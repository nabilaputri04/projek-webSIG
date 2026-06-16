let timerId = null;
let currentId = 100;

function generateRandomCoord(min, max) {
  return (Math.random() * (max - min) + min).toFixed(4);
}

function startSimulator(io, earthquakeStore) {
  function loop() {
    // Generate between 15 and 30 seconds
    const interval = Math.floor(Math.random() * (30000 - 15000 + 1)) + 15000;
    
    timerId = setTimeout(() => {
      // Logic for random generation
      const lat = parseFloat(generateRandomCoord(-6.5, -4.0));
      const lng = parseFloat(generateRandomCoord(103.5, 106.5));
      const depth_km = Math.floor(Math.random() * 290) + 10;
      
      // Magnitude generation (mostly small)
      const rand = Math.random();
      let magnitude = 0;
      if (rand < 0.7) {
        magnitude = (Math.random() * 2 + 2).toFixed(1); // 2.0 - 4.0
      } else if (rand < 0.9) {
        magnitude = (Math.random() * 1.5 + 4).toFixed(1); // 4.0 - 5.5
      } else if (rand < 0.98) {
        magnitude = (Math.random() * 1 + 5.5).toFixed(1); // 5.5 - 6.5
      } else {
        magnitude = (Math.random() * 1 + 6.5).toFixed(1); // 6.5 - 7.5
      }
      
      const newQuake = {
        id: currentId++,
        lat,
        lng,
        magnitude: parseFloat(magnitude),
        depth_km,
        description: 'Simulasi Gempa (Real-Time)',
        felt_area: magnitude >= 5.0 ? 'Dirasakan di beberapa wilayah' : '',
        tsunami_potential: magnitude >= 7.0 && depth_km < 60,
        source: 'Simulator',
        event_time: new Date().toISOString()
      };
      
      earthquakeStore.push(newQuake);
      
      // Emit to clients
      io.emit('new-earthquake', newQuake);
      
      if (newQuake.magnitude >= 5.0) {
        io.emit('earthquake-alert', newQuake);
      }
      
      loop();
    }, interval);
  }
  
  loop();
  console.log('Earthquake Simulator started.');
  
  return () => {
    if (timerId) clearTimeout(timerId);
    console.log('Earthquake Simulator stopped.');
  };
}

module.exports = { startSimulator };
