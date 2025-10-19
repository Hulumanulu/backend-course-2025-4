const { Command } = require('commander');
const fs = require('fs');
const http = require('http');
const { XMLBuilder } = require('fast-xml-parser');

const program = new Command();

program
  .requiredOption('-i, --input <path>', 'шлях до JSON-файлу')
  .requiredOption('-h, --host <host>', 'адреса сервера')
  .requiredOption('-p, --port <port>', 'порт сервера')
  .parse(process.argv);

const options = program.opts();

// Перевірка наявності файлу
if (!fs.existsSync(options.input)) {
  console.error('Cannot find input file');
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const showDate = url.searchParams.get('date') === 'true';
    const airtimeMin = url.searchParams.get('airtime_min');
    
    // Читаємо JSON файл
    const data = await fs.promises.readFile(options.input, 'utf8');
    const flights = JSON.parse(data);
    
    let filteredFlights = flights;
    
    // Фільтрація за airtime_min
    if (airtimeMin) {
      filteredFlights = filteredFlights.filter(f => f.AIR_TIME > parseInt(airtimeMin));
    }
    
    // Формування XML
    const xmlData = {
      flights: {
        flight: filteredFlights.map(f => ({
          ...(showDate && { date: f.FL_DATE }),
          air_time: f.AIR_TIME,
          distance: f.DISTANCE
        }))
      }
    };
    
    const builder = new XMLBuilder({
      ignoreAttributes: false,
      format: true
    });
    const xml = builder.build(xmlData);
    
    res.writeHead(200, { 'Content-Type': 'application/xml' });
    res.end(xml);
    
  } catch (error) {
    console.error('Error:', error);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Internal Server Error');
  }
});

server.listen(options.port, options.host, () => {
  console.log(`Server running at http://${options.host}:${options.port}/`);
  console.log('Available filters:');
  console.log('  ?date=true - show flight date');
  console.log('  ?airtime_min=X - filter by minimum air time');
});
