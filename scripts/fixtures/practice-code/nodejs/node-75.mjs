try { throw "oops"; } catch (e) { console.log(e instanceof Error, typeof e.stack); }
