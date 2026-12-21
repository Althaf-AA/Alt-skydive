const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("pilot", {
  transcript: (fn) => ipcRenderer.on("syam:transcript", (_, text) => fn(text)),
  send: (op, data) => ipcRenderer.invoke("syam:action", op, data),
  watch: (fn) => ipcRenderer.on("syam:event", (_, data) => fn(data)),
});
