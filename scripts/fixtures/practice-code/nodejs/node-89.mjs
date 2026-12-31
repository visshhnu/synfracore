const d = structuredClone({ at: new Date(0) }); const j = JSON.parse(JSON.stringify({ at: new Date(0) })); console.log(d.at instanceof Date, typeof j.at);
