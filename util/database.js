const mongodb=require('mongodb');
const MongoClient=mongodb.MongoClient;
let _db;
const mongoConnect=(callback)=>{
  MongoClient.connect('mongodb+srv://aadi150906_db_user:7V4AdGkI3MOJKjrE@cluster0.6wt76dx.mongodb.net/shop?retryWrites=true&w=majority&appName=Cluster0').then(client=>{
  console.log('Connected!');
  _db=client.db();
  callback();
}).catch(err=>{
  console.log(err);
  throw err;
});
};
const getDb=()=>{
  if (_db)
  {
    return _db;
  }
  throw 'DATABASE NOT FOUND';
}
exports.getDb=getDb;
exports.mongoConnect=mongoConnect;


