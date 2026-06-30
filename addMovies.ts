import fs from 'fs';
import https from 'https';

const newMovies = JSON.parse(fs.readFileSync('./new_movies.json', 'utf8'));

// The existing file string
const existingStr = fs.readFileSync('./src/data/movies.ts', 'utf8');

// Match everything between `export const MOVIES: Movie[] = [` and `].sort`
const arrayMatch = existingStr.match(/export const MOVIES: Movie\[\] = \[\n([\s\S]*?)\n\]\.sort/);
let existingItems = arrayMatch ? arrayMatch[1].split(',\n') : [];
existingItems = existingItems.map(s => s.trim()).filter(s => s.length > 0);

// We need to parse existing items to see what we have
const existingTitles = new Set();
let highestId = 0;

for (const line of existingItems) {
  const match = line.match(/id: '(\d+)', title: '(.*?)'/);
  if (match) {
    highestId = Math.max(highestId, parseInt(match[1]));
    existingTitles.add(match[2].replace(/\\'/g, "'"));
  }
}

async function fetchInfo(title: string, year: number): Promise<{poster: string, genre: string[]}> {
  return new Promise((resolve) => {
    const term = encodeURIComponent(title);
    const url = `https://www.omdbapi.com/?t=${term}&y=${year}&apikey=trilogy`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          let poster = '';
          let genre: string[] = [];
          if (json.Response === 'True') {
            if (json.Poster && json.Poster !== 'N/A') poster = json.Poster;
            if (json.Genre && json.Genre !== 'N/A') {
              genre = json.Genre.split(',').map((s: string) => s.trim());
            }
          }
          resolve({ poster, genre });
        } catch(e) {
          resolve({ poster: '', genre: [] });
        }
      });
    }).on('error', () => resolve({ poster: '', genre: [] }));
  });
}

async function run() {
  console.log(`Processing ${newMovies.length} movies...`);
  
  let i = 1;
  const BATCH_SIZE = 50; // process in batches to speed up
  
  for (let b = 0; b < newMovies.length; b += BATCH_SIZE) {
    const batch = newMovies.slice(b, b + BATCH_SIZE);
    
    const promises = batch.map(async (m: any) => {
      if (existingTitles.has(m.title)) return null;
      
      const { poster, genre } = await fetchInfo(m.title, m.year);
      highestId++;
      const escapedTitle = m.title.replace(/'/g, "\\'");
      const genreStr = genre.length > 0 ? `['${genre.join("', '")}']` : "[]";
      
      return `  { id: '${highestId}', title: '${escapedTitle}', year: ${m.year}, posterPath: '${poster}', genre: ${genreStr} }`;
    });
    
    const results = await Promise.all(promises);
    for (const r of results) {
      if (r) {
        existingItems.push(r);
      }
    }
    console.log(`Processed batch ${b / BATCH_SIZE + 1}`);
  }
  
  const content = `import { Movie } from '../types';\n\nexport const MOVIES: Movie[] = [\n${existingItems.join(',\n')}\n].sort((a, b) => a.title.localeCompare(b.title));\n`;

  fs.writeFileSync('./src/data/movies.ts', content);
  console.log('Done generating movies.ts');
}

run();
