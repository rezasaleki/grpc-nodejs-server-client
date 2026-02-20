const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../proto/product.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});
const protoDescriptor = grpc.loadPackageDefinition(packageDefinition);
const productPackage = protoDescriptor.product;

const client = new productPackage.ProductService('localhost:50051', grpc.credentials.createInsecure());

client.createProduct({ name: 'laptop', description: 'Asus', price: 25000000 }, (err, response) => {
    if (err) console.error(err);
    console.log('create new product: ', response);
})
