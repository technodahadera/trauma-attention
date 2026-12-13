const {WebSocketServer,createWebSocketStream}=require('ws');
const aedes=require('aedes')();
const wss=new WebSocketServer({host:'127.0.0.1',port:8083});
wss.on('connection',socket=>aedes.handle(createWebSocketStream(socket)));
