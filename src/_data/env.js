export default {
  preview: process.env.ARTIOS_PREVIEW === "1",
  buildTime: new Date().toISOString(),
};
