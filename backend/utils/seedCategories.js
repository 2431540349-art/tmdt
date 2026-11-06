const Category = require("../model/category");

const defaultCategories = [
  {
    name: "Máy tính và laptop",
    image:
      "https://cdn.shopify.com/s/files/1/1706/9177/products/NEWAppleMacbookProwithM1ProChip14InchLaptop2021ModelMKGQ3LL_A_16GB_1TBSSD_custommacbd.jpg?v=1659592838",
  },
  {
    name: "Mỹ phẩm và chăm sóc cơ thể",
    image:
      "https://indian-retailer.s3.ap-south-1.amazonaws.com/s3fs-public/2021-07/kosme1.png",
  },
  {
    name: "Phụ kiện",
    image:
      "https://img.freepik.com/free-vector/ordering-goods-online-internet-store-online-shopping-niche-e-commerce-website-mother-buying-babies-clothes-footwear-toys-infant-accessories_335657-2345.jpg?w=2000",
  },
  {
    name: "Quần áo",
    image: "https://www.shift4shop.com/2015/images/industries/clothing/clothing-apparel.png",
  },
  {
    name: "Giày dép",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvBQPQMVNRd6TtDkGs2dCri0Y-rxKkFOiEWw&usqp=CAU",
  },
  {
    name: "Quà tặng",
    image: "https://securecdn.pymnts.com/wp-content/uploads/2014/11/Gifts-Photo-700x489.jpg",
  },
  {
    name: "Chăm sóc thú cưng",
    image: "https://cdn.openpr.com/T/c/Tc15444071_g.jpg",
  },
  {
    name: "Điện thoại và máy tính bảng",
    image:
      "https://st-troy.mncdn.com/mnresize/1500/1500/Content/media/ProductImg/original/mpwp3tua-apple-iphone-14-256gb-mavi-mpwp3tua-637986832343472449.jpg",
  },
  {
    name: "Âm nhạc và game",
    image:
      "https://static.vecteezy.com/system/resources/previews/011/996/555/original/3d-black-headphone-illustration-ecommerce-icon-png.png",
  },
  {
    name: "Khác",
    image: "https://searchspring.com/wp-content/uploads/2022/10/Hero-Image-Platform-Others-2.png",
  },
];

const toSlug = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

module.exports = async function seedCategories() {
  await Category.bulkWrite(
    defaultCategories.map((category) => ({
      updateOne: {
        filter: { slug: toSlug(category.name) },
        update: {
          $setOnInsert: {
            ...category,
            slug: toSlug(category.name),
            description: "",
            status: "Active",
          },
        },
        upsert: true,
      },
    }))
  );
};
