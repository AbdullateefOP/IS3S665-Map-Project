// 1. Initialize the map and center it on Cardiff
var myMap = L.map('map').setView([51.4816, -3.1791], 12);

// 2. Add the basic OpenStreetMap background layer
var baseMap = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: 'Map data from OpenStreetMap'
}).addTo(myMap);

// 3. Add the UK Flood Map layer from the Environment Agency
var floodLayer = L.tileLayer.wms('https://environment.data.gov.uk/spatialdata/flood-map-for-planning-rivers-and-sea-flood-zone-2/wms', {
    layers: 'Flood_Map_for_Planning_Rivers_and_Sea_Flood_Zone_2', 
    format: 'image/png',
    transparent: true,
    opacity: 0.4
}).addTo(myMap);

// 4. Fetch the GeoJSON data file from the data folder
fetch('data/hubs.geojson')
    .then(function(response) {
        // Turn the response into a JSON object
        return response.json();
    })
    .then(function(data) {
        
        // 5. Add the data points to the map
        L.geoJSON(data, {
            
            // This function runs for every single point in the file
            onEachFeature: function(feature, layer) {
                
                // Create a simple popup with the name
                layer.bindPopup("Name: " + feature.properties.name);
                
                // 6. Event handling: What happens when we click the point?
                layer.on('click', function() {
                    
                    // Find the text box in the right-side panel
                    var infoBox = document.getElementById('info-box');
                    
                    // Change the text inside the box
                    infoBox.innerHTML = "You clicked: <b>" + feature.properties.name + "</b><br>" +
                                        "Type: " + feature.properties.category;
                });
            }
        }).addTo(myMap);
        
    })
    .catch(function(error) {
        // If the file can't be found, print an error to the console
        console.log("Error loading the data file: " + error);
    });