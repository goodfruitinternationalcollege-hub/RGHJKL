// data.js - demo datastore (localStorage-backed)
(function(window){
  const STORAGE_KEY = 'ds_demo_data_v1';
  const defaultData = {
    products: [
      {id:'p1', zone:'fiction', title:'The Wandering Psalm', short:'A poetic novel.', price:1200, image:'assets/images/book1.jpg', preview:null, file:null, type:'ebook'},
      {id:'p2', zone:'fiction', title:'First Light', short:'Romance & redemption.', price:800, image:'assets/images/book2.jpg', preview:null, file:null, type:'ebook'},
      {id:'e1', zone:'epamphlet', title:'Faith & Purpose — Mini', short:'Quick guide to purpose.', price:0, image:'assets/images/ep1.jpg', type:'epamphlet'},
      {id:'b1', zone:'biblebox', title:'Bible Box — Basic', short:'Monthly devotional box.', price:2500, image:'assets/images/box1.jpg', type:'package'},
      {id:'f1', zone:'faithwear', title:'Loved Tee (Brown)', short:'Brown tee with scripture.', price:4000, image:'assets/images/tee1.jpg', type:'wear'}
    ],
    orders: [],
    users: [],
    settings: { adminCode: 'ADMIN1234' }
  };
  function load(){ const raw = localStorage.getItem(STORAGE_KEY); if(!raw){ localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData)); return JSON.parse(JSON.stringify(defaultData)); } return JSON.parse(raw); }
  function save(data){ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  function getProducts(){ return load().products; }
  function getProductsByZone(zone){ return getProducts().filter(p=>p.zone===zone); }
  function getProduct(id){ return getProducts().find(p=>p.id===id); }
  function addProduct(prod){ const data=load(); data.products.unshift(prod); save(data); return prod.id; }
  function updateProduct(id, changes){ const data=load(); const idx=data.products.findIndex(p=>p.id===id); if(idx>-1){ data.products[idx]=Object.assign({}, data.products[idx], changes); save(data); } }
  function addOrder(order){ const data=load(); data.orders.push(order); save(data); return order.id; }
  function getCart(){ const raw = localStorage.getItem('ds_cart'); return raw?JSON.parse(raw):{items:[]}; }
  function saveCart(cart){ localStorage.setItem('ds_cart', JSON.stringify(cart)); }
  window.DemoDB = { getProducts, getProductsByZone, getProduct, addProduct, updateProduct, addOrder, getCart, saveCart, load };
})(window);
