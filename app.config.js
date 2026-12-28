const { withAppBuildGradle } = require('expo/config-plugins');

/* Windows'ta dosya yolu 260 karakteri geçince Android derlemesi durur. CMake uzun adları kendisi
   kısaltabilir ama React Native bu sınırı 1024'e çıkardığı için yapmaz; burada 250'ye çekilir. */
const kisaYollar = (config) =>
  withAppBuildGradle(config, (c) => {
    c.modResults.contents += '\nandroid.defaultConfig.externalNativeBuild.cmake.arguments "-DCMAKE_OBJECT_PATH_MAX=250"\n';
    return c;
  });

/* Ayarların kendisi app.json'dadır. Yalnız tanıtım sayfasındaki deneme alt klasörde durduğu için
   araclar/sayfa.mjs oranın yolunu TABAN ile verir. */
module.exports = ({ config }) => {
  const ayar = process.env.TABAN ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.TABAN } } : config;
  return process.platform === 'win32' ? kisaYollar(ayar) : ayar;
};
