const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "..", "config", ".env") });

const MONGO_URI =
  process.env.DB_URL || "mongodb://127.0.0.1:27017/multivendor";
const APPLY = process.argv.includes("--apply");
const COLLECTIONS_TO_BACKUP = [
  "users",
  "shops",
  "categories",
  "products",
  "events",
  "coupouncodes",
  "orders",
  "withdraws",
  "conversations",
  "messages",
];

function requireLocalDatabase(uri) {
  const parsed = new URL(uri);
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!["localhost", "127.0.0.1", "::1"].includes(hostname)) {
    throw new Error(
      "Migration is restricted to a local MongoDB URI; remote database was not modified."
    );
  }
  return decodeURIComponent(parsed.pathname.slice(1)) || "multivendor";
}

function toObjectId(value, field, required = false) {
  if (value instanceof mongoose.Types.ObjectId) return value;
  if (typeof value === "string" && mongoose.isValidObjectId(value)) {
    return new mongoose.Types.ObjectId(value);
  }
  if (required) {
    throw new Error(`Invalid ObjectId in required field "${field}": ${value}`);
  }
  return value == null || value === "" ? undefined : value;
}

function convertEmbeddedMessage(message) {
  const messageFields = { ...message };
  delete messageFields.conversationId;
  return {
    ...messageFields,
    _id:
      toObjectId(messageFields._id, "message._id") ||
      new mongoose.Types.ObjectId(),
    sender: toObjectId(messageFields.sender, "message.sender", true),
    createdAt: messageFields.createdAt
      ? new Date(messageFields.createdAt)
      : new Date(),
  };
}

async function backupDatabase(sourceDb, databaseName) {
  const backupName = `${databaseName}_backup_nosql_${Date.now()}`;
  const backupDb = mongoose.connection.client.db(backupName);
  for (const collectionName of COLLECTIONS_TO_BACKUP) {
    const exists = await sourceDb.listCollections({ name: collectionName }).hasNext();
    if (!exists) continue;
    const documents = await sourceDb.collection(collectionName).find({}).toArray();
    if (documents.length) {
      await backupDb.collection(collectionName).insertMany(documents, {
        ordered: true,
      });
    } else {
      await backupDb.createCollection(collectionName);
    }
  }
  return backupName;
}

async function buildConversationBuckets(sourceDb) {
  const conversations = await sourceDb
    .collection("conversations")
    .find({})
    .toArray();
  const storedMessages = await sourceDb.collection("messages").find({}).toArray();
  const bucketedByConversation = new Map();
  const legacyByConversation = new Map();

  for (const record of storedMessages) {
    const conversationId = toObjectId(
      record.conversationId,
      "messages.conversationId",
      true
    );
    const key = String(conversationId);
    const target = Array.isArray(record.messages)
      ? bucketedByConversation
      : legacyByConversation;
    if (!target.has(key)) target.set(key, []);

    if (Array.isArray(record.messages)) {
      target.get(key).push(...record.messages);
    } else {
      target.get(key).push(record);
    }
  }

  const conversationIds = new Set(conversations.map((item) => String(item._id)));
  for (const key of [...bucketedByConversation.keys(), ...legacyByConversation.keys()]) {
    if (!conversationIds.has(key)) {
      throw new Error(`Messages reference a missing conversation: ${key}`);
    }
  }

  const outputBuckets = [];
  const conversationUpdates = [];
  let totalMessages = 0;

  for (const conversation of conversations) {
    const key = String(conversation._id);
    const combined = [
      ...(bucketedByConversation.get(key) || []),
      ...(legacyByConversation.get(key) || []),
      ...(conversation.messages || []),
    ];
    const uniqueMessages = new Map();
    for (const message of combined) {
      const normalized = convertEmbeddedMessage(message);
      uniqueMessages.set(String(normalized._id), normalized);
    }
    const messages = [...uniqueMessages.values()].sort((left, right) => {
      const timeDifference =
        new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
      return timeDifference || String(left._id).localeCompare(String(right._id));
    });
    totalMessages += messages.length;

    const recentMessages = messages.slice(-100);
    const archivedMessages = messages.slice(0, -100);
    for (let index = 0; index < archivedMessages.length; index += 100) {
      outputBuckets.push({
        conversationId: conversation._id,
        bucketNumber: outputBuckets.filter(
          (bucket) => String(bucket.conversationId) === key
        ).length + 1,
        messages: archivedMessages.slice(index, index + 100),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    conversationUpdates.push({
      updateOne: {
        filter: { _id: conversation._id },
        update: {
          $set: {
            members: (conversation.members || []).map((member) =>
              toObjectId(member, "conversations.members", true)
            ),
            lastMessageId: toObjectId(
              conversation.lastMessageId,
              "conversations.lastMessageId"
            ),
            messages: recentMessages,
            nextBucketNumber:
              outputBuckets.filter(
                (bucket) => String(bucket.conversationId) === key
              ).length + 1,
          },
          $unset: { bucketNumber: "" },
        },
      },
    });
  }

  return { conversations, outputBuckets, conversationUpdates, totalMessages };
}

async function migrate() {
  const databaseName = requireLocalDatabase(MONGO_URI);
  await mongoose.connect(MONGO_URI);
  const sourceDb = mongoose.connection.db;

  const [
    productDocuments,
    eventDocuments,
    couponDocuments,
    orderDocuments,
    withdrawDocuments,
  ] =
    await Promise.all([
      sourceDb.collection("products").find({}).toArray(),
      sourceDb.collection("events").find({}).toArray(),
      sourceDb.collection("coupouncodes").find({}).toArray(),
      sourceDb.collection("orders").find({}).toArray(),
      sourceDb.collection("withdraws").find({}).toArray(),
    ]);
  const buckets = await buildConversationBuckets(sourceDb);

  for (const product of productDocuments) {
    toObjectId(product.shopId, "products.shopId", true);
    if (product.categoryId) {
      toObjectId(product.categoryId, "products.categoryId", true);
    }
    for (const review of product.reviews || []) {
      if (review.productId) {
        toObjectId(review.productId, "products.reviews.productId", true);
      }
    }
  }
  for (const event of eventDocuments) {
    toObjectId(event.shopId, "events.shopId", true);
    const conflictingProduct = productDocuments.find(
      (product) => String(product._id) === String(event._id)
    );
    if (
      conflictingProduct &&
      (conflictingProduct.type !== "event" || !conflictingProduct.eventDetails)
    ) {
      throw new Error(`Product/Event _id collision prevents migration: ${event._id}`);
    }
    if (event.categoryId) {
      toObjectId(event.categoryId, "events.categoryId", true);
    }
    for (const review of event.reviews || []) {
      if (review.productId) {
        toObjectId(review.productId, "events.reviews.productId", true);
      }
    }
  }
  for (const coupon of couponDocuments) {
    toObjectId(coupon.shopId, "coupouncodes.shopId", true);
  }
  for (const order of orderDocuments) {
    if (order.user?._id) toObjectId(order.user._id, "orders.user._id", true);
    for (const item of order.cart || []) {
      toObjectId(item._id, "orders.cart._id", true);
      toObjectId(item.shopId, "orders.cart.shopId", true);
      if (item.categoryId) {
        toObjectId(item.categoryId, "orders.cart.categoryId", true);
      }
    }
  }
  for (const withdraw of withdrawDocuments) {
    if (withdraw.seller?._id) {
      toObjectId(withdraw.seller._id, "withdraws.seller._id", true);
    }
  }

  console.log(
    JSON.stringify(
      {
        database: databaseName,
        mode: APPLY ? "apply" : "dry-run",
        products: productDocuments.length,
        eventsToMerge: eventDocuments.length,
        coupons: couponDocuments.length,
        orders: orderDocuments.length,
        withdraws: withdrawDocuments.length,
        conversations: buckets.conversations.length,
        messages: buckets.totalMessages,
        messageArchiveBuckets: buckets.outputBuckets.length,
      },
      null,
      2
    )
  );

  if (!APPLY) {
    console.log("Dry run only. Re-run with --apply to back up and migrate local data.");
    return;
  }

  const backupName = await backupDatabase(sourceDb, databaseName);
  console.log(`Created backup database: ${backupName}`);

  const products = sourceDb.collection("products");
  for (const event of eventDocuments) {
    const existingProduct = await products.findOne({ _id: event._id });
    if (
      existingProduct &&
      (existingProduct.type !== "event" || !existingProduct.eventDetails)
    ) {
      throw new Error(`Product/Event _id collision prevents migration: ${event._id}`);
    }

    const migratedEvent = { ...event };
    const eventStatus = migratedEvent.status || "Running";
    delete migratedEvent.start_Date;
    delete migratedEvent.Finish_Date;
    migratedEvent.type = "event";
    migratedEvent.eventDetails = {
      start_Date: event.start_Date,
      Finish_Date: event.Finish_Date,
      status: eventStatus,
    };
    migratedEvent.status = ["Active", "Hidden", "Disabled"].includes(event.status)
      ? event.status
      : "Active";
    migratedEvent.shopId = toObjectId(
      event.shopId,
      "events.shopId",
      true
    );
    migratedEvent.categoryId = toObjectId(
      event.categoryId,
      "events.categoryId"
    );
    migratedEvent.reviews = (event.reviews || []).map((review) => ({
      ...review,
      ...(review.productId
        ? {
            productId: toObjectId(
              review.productId,
              "events.reviews.productId",
              true
            ),
          }
        : {}),
    }));
    await products.replaceOne({ _id: event._id }, migratedEvent, {
      upsert: true,
    });
  }

  await products.updateMany(
    { type: { $exists: false } },
    { $set: { type: "normal" } }
  );
  for (const product of productDocuments) {
    await products.updateOne(
      { _id: product._id },
      {
        $set: {
          shopId: toObjectId(product.shopId, "products.shopId", true),
          ...(product.categoryId
            ? {
                categoryId: toObjectId(
                  product.categoryId,
                  "products.categoryId",
                  true
                ),
              }
            : {}),
          ...(Array.isArray(product.reviews)
            ? {
                reviews: product.reviews.map((review) => ({
                  ...review,
                  ...(review.productId
                    ? {
                        productId: toObjectId(
                          review.productId,
                          "products.reviews.productId",
                          true
                        ),
                      }
                    : {}),
                })),
              }
            : {}),
        },
      }
    );
  }

  for (const coupon of couponDocuments) {
    const update = {
      shopId: toObjectId(coupon.shopId, "coupouncodes.shopId", true),
    };
    if (coupon.selectedProduct && mongoose.isValidObjectId(coupon.selectedProduct)) {
      update.selectedProduct = toObjectId(
        coupon.selectedProduct,
        "coupouncodes.selectedProduct",
        true
      );
    } else if (coupon.selectedProduct) {
      update.selectedProductName = coupon.selectedProduct;
      update.selectedProduct = null;
    }
    await sourceDb.collection("coupouncodes").updateOne(
      { _id: coupon._id },
      { $set: update }
    );
  }

  for (const order of orderDocuments) {
    const cart = (order.cart || []).map((item) => ({
      ...item,
      _id: toObjectId(item._id, "orders.cart._id", true),
      shopId: toObjectId(item.shopId, "orders.cart.shopId", true),
      ...(item.categoryId
        ? {
            categoryId: toObjectId(
              item.categoryId,
              "orders.cart.categoryId",
              true
            ),
          }
        : {}),
    }));
    const user = order.user
      ? {
          ...order.user,
          ...(order.user._id
            ? { _id: toObjectId(order.user._id, "orders.user._id", true) }
            : {}),
        }
      : order.user;
    await sourceDb
      .collection("orders")
      .updateOne({ _id: order._id }, { $set: { cart, user } });
  }

  for (const withdraw of withdrawDocuments) {
    if (withdraw.seller?._id) {
      await sourceDb.collection("withdraws").updateOne(
        { _id: withdraw._id },
        {
          $set: {
            "seller._id": toObjectId(
              withdraw.seller._id,
              "withdraws.seller._id",
              true
            ),
          },
        }
      );
    }
  }

  for (const conversation of buckets.conversationUpdates) {
    await sourceDb
      .collection("conversations")
      .updateOne(conversation.updateOne.filter, conversation.updateOne.update);
  }
  await sourceDb.collection("messages").deleteMany({});
  if (buckets.outputBuckets.length) {
    await sourceDb.collection("messages").insertMany(buckets.outputBuckets);
  }
  await sourceDb.collection("messages").createIndex(
    { conversationId: 1, bucketNumber: 1 },
    { unique: true }
  );

  const mergedEventIds = await products.countDocuments({
    _id: { $in: eventDocuments.map((event) => event._id) },
    type: "event",
    eventDetails: { $exists: true },
  });
  const archivedMessageCount = (
    await sourceDb.collection("messages").find({}).toArray()
  ).reduce((count, bucket) => count + bucket.messages.length, 0);
  const recentMessageCount = (
    await sourceDb.collection("conversations").find({}).project({ messages: 1 }).toArray()
  ).reduce((count, conversation) => count + (conversation.messages || []).length, 0);

  if (
    mergedEventIds !== eventDocuments.length ||
    archivedMessageCount + recentMessageCount !== buckets.totalMessages
  ) {
    throw new Error("Post-migration verification failed; events collection was retained.");
  }

  const eventsCollectionExists = await sourceDb
    .listCollections({ name: "events" })
    .hasNext();
  if (eventsCollectionExists) {
    await sourceDb.collection("events").drop();
  }
  console.log(
    JSON.stringify(
      {
        result: "success",
        productsAfterMerge: await products.countDocuments(),
        eventsCollectionRemoved: eventsCollectionExists,
        migratedMessages: archivedMessageCount + recentMessageCount,
        backupDatabase: backupName,
      },
      null,
      2
    )
  );
}

migrate()
  .catch((error) => {
    console.error("Schema migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
