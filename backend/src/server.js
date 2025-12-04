require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');

const apiRoutes = require('./routes/api');
const { initIndex } = require('./services/elasticService');

const app = express();
const port = process.env.PORT || 8888;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/v1/api/', apiRoutes);

(async () => {
  try {
    // 1. KẾT NỐI VÀ SYNC DATABASE
    await db.sequelize.sync({ alter: true });
    console.log("✅ All models were synchronized successfully.");

    // 2. KHỞI TẠO INDEX ELASTICSEARCH
    await initIndex();

    app.listen(port, () => {
      console.log(`✅ Backend Nodejs App listening on port ${port}`);
    });
  } catch (error) {
    console.log(">>> Error connecting to DB or syncing models: ", error);
  }
})();