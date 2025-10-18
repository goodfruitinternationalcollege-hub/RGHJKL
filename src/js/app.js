// app.js - small bootstrap (keeps simple)
(function(){
  // Ensure demo DB exists
  if(!localStorage.getItem('ds_demo_data_v1')) DemoDB.load();
  // If DemoDB images were saved as data URLs, ensure products reference them
  const data = DemoDB.load();
  // If images are plain paths, it's okay - browser will attempt to load; this is a static demo.
  // Nothing else needed here for bootstrap.
})();