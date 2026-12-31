try {
  setTimeout(() => { throw new Error("late"); }, 0);
} catch {
  console.log("caught");
}
