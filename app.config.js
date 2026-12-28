/* Ayarların kendisi app.json'dadır. Yalnız tanıtım sayfasındaki deneme alt klasörde durduğu için
   araclar/sayfa.mjs oranın yolunu TABAN ile verir. */
module.exports = ({ config }) =>
  process.env.TABAN ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.TABAN } } : config;
