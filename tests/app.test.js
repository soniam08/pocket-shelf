const test=require('node:test');const assert=require('node:assert/strict');const {normalize,matches,tidy,examples,safeColor,safeStyle,safeImage}=require('../books.js');
test('búsqueda sin tildes',()=>assert.equal(normalize('  Fantasía  '),'fantasia'));
test('filtros por estado y autor',()=>{assert.equal(matches(examples[1],'Nora','done'),true);assert.equal(matches(examples[1],'Nora','reading'),false)});
test('datos inválidos no se aceptan',()=>{assert.equal(tidy({}),null);assert.deepEqual(tidy([null,{}]),[])});
test('normaliza portadas y puntuación',()=>{const [book]=tidy([{...examples[0],rating:9,color:-1,coverStyle:'botanical',coverImage:'javascript:alert(1)'}]);assert.equal(book.rating,0);assert.equal(book.color,0);assert.equal(book.coverStyle,'romance');assert.equal(book.coverImage,'')});
test('solo imágenes jpeg locales válidas',()=>{assert.equal(safeImage('https://example.com/image.jpg'),'');assert.equal(safeImage('data:image/jpeg;base64,AAAA'),'data:image/jpeg;base64,AAAA')});

test('la migración conserva el título, diario, reseña y citas',()=>{
 const original={...examples[1],rating:4,coverImage:'data:image/jpeg;base64,AAAA'};
 const [book]=tidy([original]);
 assert.equal(book.title,original.title);assert.equal(book.review,original.review);assert.equal(book.quote,original.quote);
 assert.equal(book.rating,4);assert.equal(book.coverImage,original.coverImage);
});
test('un filtro vacío y una biblioteca vacía son válidos',()=>{
 assert.equal(matches(examples[0],'',''),true);assert.deepEqual(tidy([]),[]);
});
test('el color, género y foto se normalizan sin tocar el original',()=>{
 const original={...examples[1],color:99,coverStyle:'invalid',coverImage:'not-an-image'};
 const [book]=tidy([original]);
 assert.equal(book.color,0);assert.equal(book.coverStyle,'aventura');assert.equal(book.coverImage,'');
 assert.equal(original.color,99);
});
test('entrada del navegador y módulos Node mantienen la misma API',()=>{
 assert.equal(require('../app.js').matches,matches);
});
