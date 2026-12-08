const parcelEvents = require("../events/parcelEvents");

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function sendSmsNotification(notification) {
  const trackingId = notification?.trackingId || "unknown";
  const startedAt = Date.now();

  try {
    console.log(
      `[NOTIFY] START trackingId=${trackingId} at=${new Date(startedAt).toISOString()}`
    );

    await wait(2000);

    const finishedAt = Date.now();
    console.log(
      `[NOTIFY] DONE trackingId=${trackingId} at=${new Date(finishedAt).toISOString()} elapsedMs=${finishedAt - startedAt}`
    );
  } catch (error) {
    console.error(
      `[NOTIFY] ERROR trackingId=${trackingId} name=${error.name || "UnknownError"}`
    );
  }
}

parcelEvents.on("parcel-booked", (notification) => {
  sendSmsNotification(notification).catch((error) => {
    console.error(
      `[NOTIFY] ERROR trackingId=${notification?.trackingId || "unknown"} name=${error.name || "UnknownError"}`
    );
  });
});