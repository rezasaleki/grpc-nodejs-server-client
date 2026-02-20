const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../proto/product.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition);
const productPackage = protoDescriptor.product;

const products = [];
let nextId = 0;

const productServices = {
    getProduct: (call, callback) => {
        const productId = call.request.id;
        const product = products.find(p => p.id === productId);
        if (product) {
            callback(null, product);
        } else {
            callback({
                code: grpc.status.NOT_FOUND,
                details: "product not found"
            });
        }
    },
    listProducts: (call, callback) => {
        callback(null, { products });
    },
    createProduct: (call, callback) => {
        if (!call.request) {
            return callback({
                code: grpc.status.INVALID_ARGUMENT,
                details: "request no data !"
            });
        }
        const product = call.request;
        product.id = ++nextId;
        products.push(product);
        callback(null, product);
    },
    updateProduct: (call, callback) => {
        const updatedProduct = call.request;
        const index = products.findIndex(p => p.id === updatedProduct.id);
        if (index !== -1) {
            products[index] = updatedProduct;
            callback(null, updatedProduct);
        } else {
            callback({
                code: grpc.status.NOT_FOUND,
                details: "The not found product for update !"
            });
        }
    },
    deleteProduct: (call, callback) => {
        const productId = call.request.id;
        const initialLength = products.length;
        const filteredProducts = products.filter(p => p.id !== productId);
        products.length = 0;
        products.push(...filteredProducts);
        
        const success = initialLength !== products.length;
        callback(null, { success });
    }
}

function main() {
    const server = new grpc.Server();

    server.addService(productPackage.ProductService.service, productServices);

    server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), (err, port) => {
        if (err) {
            console.error(err);
            return;
        }
        console.log(`gRPC server is running port: ${port}`);
    });
}

main();