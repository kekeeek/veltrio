// Preload minimal : expose uniquement un indicateur "version bureau".
const { contextBridge } = require("electron");
contextBridge.exposeInMainWorld("veltrioDesktop", Object.freeze({ isDesktop: true }));
