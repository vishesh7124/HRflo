import express from "express";
const app = express();
app.listen(4001, () => {
    console.log("running 4001");
    // setTimeout(() => console.log("timeout"), 60000);
});
