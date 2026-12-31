const { port1, port2 } = new MessageChannel(); try { port1.postMessage({ format: (x) => x }); } catch (e) { console.log(e.name); } finally { port1.close(); port2.close(); }
