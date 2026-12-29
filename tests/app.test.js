const test=require('node:test');const assert=require('node:assert/strict');const {normalize,matches,tidy,examples,safeColor,safeStyle,safeImage}=require('../app.js');
test('búsqueda sin tildes',()=>assert.equal(normalize('  Fantasía  '),'fantasia'));
test('filtros por estado y autor',()=>{assert.equal(matches(examples[1],'Nora','done'),true);assert.equal(matches(examples[1],'Nora','reading'),false)});
test('datos inválidos no se aceptan',()=>{assert.equal(tidy({}),null);assert.deepEqual(tidy([null,{}]),[])});
test('normaliza portadas y puntuación',()=>{const [book]=tidy([{...examples[0],rating:9,color:-1,coverStyle:'botanical',coverImage:'javascript:alert(1)'}]);assert.equal(book.rating,0);assert.equal(book.color,0);assert.equal(book.coverStyle,'romance');assert.equal(book.coverImage,'')});
test('solo imágenes jpeg locales válidas',()=>{assert.equal(safeImage('https://example.com/image.jpg'),'');assert.equal(safeImage('data:image/jpeg;base64,AAAA'),'data:image/jpeg;base64,AAAA')});
