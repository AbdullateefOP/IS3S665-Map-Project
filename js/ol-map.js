// 1. Set up the map view (centered on Cardiff)
var view = new ol.View({
    center: ol.proj.fromLonLat([-3.1791, 51.4816], 'EPSG:3857'), // OpenLayers needs coordinates in Lon/Lat format
    zoom: 12
});

// 2. Create the base map layer (OpenStreetMap)
var baseLayer = new ol.layer.Tile({
    source: new ol.source.OSM()
});

// 3. Create the WMS Flood Layer
var floodLayer = new ol.layer.Tile({
    opacity: 0.5,
    source: new ol.source.TileWMS({
        url: 'https://environment.data.gov.uk/spatialdata/flood-map-for-planning-rivers-and-sea-flood-zone-2/wms',
        params: {
            'LAYERS': 'Flood_Map_for_Planning_Rivers_and_Sea_Flood_Zone_2',
            'TILED': true
        }
    })
});

// 4. Create an empty layer for our GeoJSON data
var vectorSource = new ol.source.Vector();
var vectorLayer = new ol.layer.Vector({
    source: vectorSource
});

// 5. Initialize the Map
var map = new ol.Map({
    target: 'map', // This matches the id="map" in the HTML
    layers: [baseLayer, floodLayer, vectorLayer],
    view: view
});

// 6. Load the GeoJSON data
fetch('data/hubs.geojson')
    .then(function(response) {
        if (!response.ok) {
            throw new Error('HTTP ' + response.status);
        }
        return response.json();
    })
    .then(function(data) {
        // OpenLayers needs a specific format to read GeoJSON
        var geojsonFormat = new ol.format.GeoJSON();

        // Read the features from our file
        // Note: We use 'EPSG:4326' because our data file is in standard Lat/Lon
        // We project it to 'EPSG:3857' because that's what the web map uses
        var features = geojsonFormat.readFeatures(data, {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:3857'
        });

        // Add the features to our vector layer
        vectorSource.addFeatures(features);
    })
    .catch(function(error) {
        console.log("Error loading GeoJSON: " + error);
    });

// 7. Add a click event to the map (Feature Inspector)
map.on('click', function(event) {
    // Check if we actually clicked on a feature
    map.forEachFeatureAtPixel(event.pixel, function(feature) {
        // Get the properties (name, category) from the clicked point
        var props = feature.getProperties();

        // Update the side panel
        var infoBox = document.getElementById('info-box');
        infoBox.innerHTML = "You clicked: <b>" + props.name + "</b><br>Type: " + props.category;

        return true; // stop checking other features
    });
});

// Optional: Change the mouse cursor to a pointer when hovering over a feature
map.on('pointermove', function(event) {
    var hit = map.hasFeatureAtPixel(event.pixel);
    map.getTargetElement().style.cursor = hit ? 'pointer' : '';
});