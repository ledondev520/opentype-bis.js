import assert from 'assert';
import glyf from '../src/tables/glyf.mjs';

function putI16(bytes, value) {
  const v = value < 0 ? value + 0x10000 : value;
  bytes.push((v >>> 8) & 0xff, v & 0xff);
}
function putU16(bytes, value) {
  bytes.push((value >>> 8) & 0xff, value & 0xff);
}
function simpleGlyph(flags = 0x41) {
  const bytes = [];
  putI16(bytes, 1);
  putI16(bytes, 0); putI16(bytes, 0); putI16(bytes, 0); putI16(bytes, 0);
  putU16(bytes, 0);
  putU16(bytes, 0);
  bytes.push(flags);
  return bytes;
}
function compositeGlyph(flags = 0xe03) {
  const bytes = [];
  putI16(bytes, -1);
  putI16(bytes, 0); putI16(bytes, 0); putI16(bytes, 0); putI16(bytes, 0);
  putU16(bytes, flags);
  putU16(bytes, 0);
  putI16(bytes, 0); putI16(bytes, 0);
  return bytes;
}

describe('glyf flags', function () {
  it('preserves simple and composite component flags', function () {
    const bytes = [...simpleGlyph(), ...compositeGlyph()];
    const data = new DataView(Uint8Array.from(bytes).buffer);
    const font = { unitsPerEm: 1000 };
    const glyphs = glyf.parse(data, 0, [0, 15, bytes.length], font, { lowMemory: false });
    font.glyphs = glyphs;

    const simple = glyphs.get(0);
    simple.path;
    assert.strictEqual(simple.flags[0], 0x41);

    const composite = glyphs.get(1);
    composite.path;
    assert.strictEqual(composite.components[0].flags, 0xe03);
  });
});
