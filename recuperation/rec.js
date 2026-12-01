const { SerialPort } = require('serialport')


async function listPort() {
    const ports = await SerialPort.list();
    console.log(ports);
    var com;
    ports.forEach(port => {
        if (port.manufacturer.includes("Microsoft")) {
            com = port.path;
        }
    })
    console.log(com);
    return com;
}

async function ConnectionArduino() {

    const portComFind = await listPort();

    // Create a port
    const port = new SerialPort({
        path: portComFind,
        baudRate: 4800,
    })

    // // Read data that is available but keep the stream in "paused mode"
    port.on('readable', function () {
        //console.log('Data:', port.read())
        const ascii = port.read().toString();
        //console.log(ascii);
        if (ascii.includes("$") || i > 0) {
            tram += ascii;
            i++;
        }
        if (ascii.includes("\r")) {
            //console.log(tram);
            identification(tram);
            tram = "";
            i = 0;
        }
    })
}



var i = 0;
var tram = "";


function identification(tram) {
    if (tram.includes("$GPGLL")) {
        const split = tram.split(',');
        console.log("\n");

        //console.log(tram);

        //console.log(split);

        var latitude = split[1];
        var longitude = split[3];
        latitude = latitude/100;
        longitude= longitude/100;

        console.log(latitude);
        console.log(longitude);

        fetch('http://172.29.18.208:3010/insererPoints', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ latitude: latitude, longitude: longitude })
        });

    }
}

ConnectionArduino();