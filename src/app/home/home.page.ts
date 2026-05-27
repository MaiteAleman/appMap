import { Component, AfterViewInit } from '@angular/core';
import { Geolocation } from "@capacitor/geolocation";
import * as L from "leaflet";

@Component({
selector:'app-home',
templateUrl:'home.page.html',
styleUrls:['home.page.scss'],
standalone:false
})

export class HomePage implements AfterViewInit{

map!:L.Map;

puntos:any[]=[];

rutasGuardadas:any[]=[];

contador=0;

rutaActual:any;

customIcon=L.icon({

iconUrl:'assets/icon/marker-map.png',

iconSize:[40,45],

iconAnchor:[20,40]

});

constructor(){}

ngAfterViewInit(){

setTimeout(()=>{

this.cargarMapa();

this.cargarRutas();

},500);

}

cargarMapa(){

this.map=L.map('mapId').setView(
[4.60971,-74.08175],
18
);

L.tileLayer(
'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
{
attribution:'OpenStreetMap'
}
).addTo(this.map);

setTimeout(()=>{

this.map.invalidateSize();

},500);

}

async obtenerPunto(){

const position=
await Geolocation.getCurrentPosition({

enableHighAccuracy:true,

timeout:10000,

maximumAge:0

});

let lat=
position.coords.latitude;

let lng=
position.coords.longitude;

L.marker(
[lat,lng],
{
icon:this.customIcon
}
)

.addTo(this.map)

.bindPopup(
"Punto "+this.contador
)

.openPopup();


this.puntos.push({

nombre:
"Punto "+this.contador,

coordenadas:[
lat,
lng
]

});


localStorage.setItem(
"puntos",
JSON.stringify(
this.puntos
)
);

this.contador++;

}



trazar(){

let datos=
localStorage.getItem(
"puntos"
);

if(datos){

this.puntos=
JSON.parse(datos);

}

if(this.rutaActual){

this.map.removeLayer(
this.rutaActual
);

}

this.rutaActual=

L.polyline(

this.puntos.map(
p=>p.coordenadas
),

{

color:'red',

weight:5

}

)

.addTo(
this.map
);


this.map.fitBounds(

this.rutaActual.getBounds()

);

}


guardarRuta(){

if(this.puntos.length==0){

alert("No hay puntos");

return;

}

this.rutasGuardadas.push({

nombre:"Ruta "+(this.rutasGuardadas.length+1),

puntos:[...this.puntos]

});

localStorage.setItem(

"rutasGuardadas",

JSON.stringify(
this.rutasGuardadas
)

);

alert("Ruta guardada");

}



cargarRutas(){

let datos=

localStorage.getItem(
"rutasGuardadas"
);

if(datos){

this.rutasGuardadas=
JSON.parse(datos);

}

}



verRuta(index:number){

if(this.rutaActual){

this.map.removeLayer(
this.rutaActual
);

}

let ruta=
this.rutasGuardadas[index];

this.rutaActual=

L.polyline(

ruta.puntos.map(
(p:any)=>p.coordenadas
),

{

color:'blue',

weight:5

}

)

.addTo(
this.map
);

this.map.fitBounds(

this.rutaActual.getBounds()

);

}



eliminarRuta(index:number){

this.rutasGuardadas.splice(
index,
1
);

localStorage.setItem(

"rutasGuardadas",

JSON.stringify(
this.rutasGuardadas
)

);

alert("Ruta eliminada");

}



borrarTodo(){

localStorage.removeItem(
"puntos"
);

localStorage.removeItem(
"rutasGuardadas"
);

this.puntos=[];

this.rutasGuardadas=[];

this.contador=0;

if(this.rutaActual){

this.map.removeLayer(
this.rutaActual
);

}

this.map.eachLayer((layer:any)=>{

if(layer instanceof L.Marker){

this.map.removeLayer(
layer
);

}

});

alert("Datos eliminados");

}

}