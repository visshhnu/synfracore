console.log(new URL("../c?q=a+b", "https://example.com/a/b/").href, new URLSearchParams("q=a+b").get("q"));
