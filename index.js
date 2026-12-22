import { Logged, client } from "./utility/teleproto.js";
await Logged();
const { firstName } = await client.getMe();
import path from "node:path";
import { rename, unlink } from "node:fs/promises";
import express from "express";
import cors from "cors";
import multer from "multer";
const app = express();
const upload = multer({
  dest: "upload/",
});
app.use(cors({ origin: "*" }));
app.use(express.json());
app.get("/", (req, res) => {
  res.json({ server: "OK" });
});
app.get("/image/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const message = await client.getMessageByLink(`https://t.me/Cudmy/${id}`);
    const media = await client.downloadMedia(message);
    res.set("Content-Type", "image/jpeg");
    res.send(media);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});
let loading = false;
app.post("/", upload.single("image"), async (req, res) => {
  loading = true;
  try {
    const extension = path.extname(req.file.originalname);
    const userImage = `${req.file.path}${extension}`;
    await rename(req.file.path, userImage);
    const message = await client.sendFile("https://t.me/Cudmy", {
      file: userImage,
      caption: "By @Thnoxs",
    });
    console.log("uploaded");
    await unlink(userImage);
    loading = false;
    res.json({
      messageId: message.id,
      isLoading: loading,
    });
  } catch (error) {
    res.send(error.message);
  }
});
app.listen(process.env.PORT || 3000, () => {
  console.log({ Server: "Running 🏃", client: firstName });
});
