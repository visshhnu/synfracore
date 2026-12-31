import path from "node:path"; console.log(path.posix.join("/srv/app", "../logs", "a.log"), path.posix.resolve("/srv", "app", "/tmp", "x"));
