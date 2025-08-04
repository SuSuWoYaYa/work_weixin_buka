// 企业微信加解密库
const crypto = require("@wecom/crypto");
// ### 获取消息体签名
//import { getSignature } from '@wecom/crypto';
//### 解密消息
//import { decrypt } from '@wecom/crypto';

// 导入 express 模块
const express = require("express");
// 创建 express 的服务器实例
const app = express();


//企业微信Token
const Token = "wUbo3SaXhCFo4b5XNcQoulbVwTItm8dT";
//企业微信 EncodingAESKey
const EncodingAESKey = "ztAGDlulOkwvD5qCq4SR5HBy4CGZhnztY87fbPcLIpF";

const cors = require("cors");


//Express 有一个官方支持的模块 body-parser，它包括一个 解析器，用于 URL 编码的请求体，比如 HTML 表单提交的请求体。
app.use(express.urlencoded({ extended: true }));

//Express 有一个内置 express.json() 方法，该方法返回一个 Express 中间件函数，将 JSON HTTP 请求体解析为 JavaScript 对象。
//json() 中间件将一个 body 属性添加到 Express req 中。您可以使用 req.body
// 解析此应用程序的 JSON 正文。确保在路由处理程序之前放置 app.use(express.json())！
app.use(express.json());


// If it is not a DEV environment:
//CORS跨域配置和静态访问服务
app.use(
  cors({
    //正式打包时用  origin: "*",
    // origin: "*",
    origin: "http://localhost:80",
    credentials: true,
  })
);

// 托管静态资源
app.use(express.static("./dist"));

//配置静态资源
app.use(express.static("public"));
app.use("/static", express.static("static"));

// //设置中间件 
app.use((req, res, next) => {

  res.header("Access-Control-Allow-Credentials", "true");

  if (req.url.includes("msg_signature")) {
    console.log("网址签名有效 ", req.url);

    console.log("req.query=", req.query);
    var msg_signature = req.query.msg_signature;
    var timestamp = req.query.timestamp;
    var nonce = req.query.nonce;
    var echostr = req.query.echostr;

    const signature = crypto.getSignature(Token, timestamp, nonce, echostr);
    //expect(signature).toEqual(query.signature);
    if (signature == msg_signature) {
      console.log("核对签名正确, signature=", signature);

    } else {
      console.log("核对签名失败, signature=", signature);
    }


    const { message, id } = crypto.decrypt(EncodingAESKey, echostr);

    console.log({ message, id });
    res.send(message);

  } else {
    console.log("网址签名无效,访问被拒绝", req.url);
    res.send({ code: 401, errInfo: "网址签名无效" });
    // }


  }
});

app.use((req, res) => {
  res.status(404).send("丢了");
});

// 调用 app.listen 方法，指定端口号并启动 web 服务器
const port = 80;
app.listen(port, function () {
  console.log("Express server running at port " + port);
});
