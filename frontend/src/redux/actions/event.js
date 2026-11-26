import axios from "axios";
import { getErrorMessage, server } from "../../server";

// create event
export const createevent = (newForm) => async (dispatch, getState) => {
  try {
    dispatch({
      type: "eventCreateRequest",
    });

    const isFormData = typeof FormData !== "undefined" && newForm instanceof FormData;
    const config = {
      headers: isFormData
        ? { "Content-Type": "multipart/form-data" }
        : { "Content-Type": "application/json" },
      withCredentials: true,
    };

    const { data } = await axios.post(
      `${server}/event/create-event`,
      newForm,
      config
    );
    dispatch({
      type: "eventCreateSuccess",
      payload: data.event,
    });
    const currentEvents = getState().events.allEvents || [];
    dispatch({
      type: "getAlleventsSuccess",
      payload: [
        data.event,
        ...currentEvents.filter((event) => event._id !== data.event._id),
      ],
    });
  } catch (error) {
    dispatch({
      type: "eventCreateFail",
      payload: getErrorMessage(error),
    });
  }
};

// create event from existing attached products
export const createEventFromProducts = (eventData) => async (
  dispatch,
  getState
) => {
  try {
    dispatch({
      type: "eventCreateRequest",
    });

    const isFormData = typeof FormData !== "undefined" && eventData instanceof FormData;
    const config = {
      headers: isFormData
        ? { "Content-Type": "multipart/form-data" }
        : { "Content-Type": "application/json" },
      withCredentials: true,
    };

    const { data } = await axios.post(
      `${server}/event/create-event-from-products`,
      eventData,
      config
    );

    const createdEvents = data.events || (data.event ? [data.event] : []);
    dispatch({
      type: "eventCreateSuccess",
      payload: createdEvents[0],
    });
    const createdEventIds = new Set(
      createdEvents.map((event) => String(event._id))
    );
    const currentEvents = getState().events.allEvents || [];
    dispatch({
      type: "getAlleventsSuccess",
      payload: [
        ...createdEvents,
        ...currentEvents.filter(
          (event) => !createdEventIds.has(String(event._id))
        ),
      ],
    });
    return data;
  } catch (error) {
    const errorMsg = getErrorMessage(error);
    dispatch({
      type: "eventCreateFail",
      payload: errorMsg,
    });
    throw error;
  }
};

// get all events of a shop
export const getAllEventsShop = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "getAlleventsShopRequest",
    });

    const { data } = await axios.get(`${server}/event/get-all-events/${id}`);
    dispatch({
      type: "getAlleventsShopSuccess",
      payload: data.events,
    });
  } catch (error) {
    dispatch({
      type: "getAlleventsShopFailed",
      payload: getErrorMessage(error),
    });
  }
};

// delete event of a shop
export const deleteEvent = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "deleteeventRequest",
    });

    const { data } = await axios.delete(
      `${server}/event/delete-shop-event/${id}`,
      {
        withCredentials: true,
      }
    );

    dispatch({
      type: "deleteeventSuccess",
      payload: data.message,
    });
  } catch (error) {
    dispatch({
      type: "deleteeventFailed",
      payload: getErrorMessage(error),
    });
  }
};

// get all events
export const getAllEvents = () => async (dispatch) => {
  try {
    dispatch({
      type: "getAlleventsRequest",
    });

    const { data } = await axios.get(`${server}/event/get-all-events`);
    dispatch({
      type: "getAlleventsSuccess",
      payload: data.events,
    });
  } catch (error) {
    dispatch({
      type: "getAlleventsFailed",
      payload: getErrorMessage(error),
    });
  }
};
