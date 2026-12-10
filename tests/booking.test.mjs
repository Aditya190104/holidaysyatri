import test from 'node:test';
import assert from 'node:assert/strict';
import {validDate,validateDates,validPhone,parseDemoHistory,localDate} from '../src/lib/booking.ts';
test('valid calendar dates',()=>{assert.equal(validDate('2028-02-29'),true);assert.equal(validDate('2027-02-29'),false);assert.equal(validDate('2027-13-01'),false);});
test('date validation',()=>{assert.equal(validateDates('2027-01-01',undefined,'2027-01-01'),null);assert.ok(validateDates('2026-12-31',undefined,'2027-01-01'));assert.ok(validateDates('2027-01-01','2027-01-01','2027-01-01'));assert.equal(validateDates('2027-01-01','2027-01-01','2027-01-01',true),null);});
test('phone validation',()=>{assert.equal(validPhone('+91 00000 00000'),true);assert.equal(validPhone('123'),false);assert.equal(validPhone('abcdefgh'),false);assert.equal(validPhone('1+2345678'),false);});
test('malformed history and private field removal',()=>{assert.deepEqual(parseDemoHistory('{"x":1}'),[]);assert.deepEqual(parseDemoHistory('not json'),[]);assert.deepEqual(parseDemoHistory('[null,1,{}]'),[]);assert.deepEqual(parseDemoHistory(JSON.stringify([{id:'VC-A',type:'cab',created:'2027-01-01',phone:'private'}])),[{id:'VC-A',type:'cab',created:'2027-01-01'}]);});
test('local date formatting',()=>assert.equal(localDate(new Date(2027,0,2)), '2027-01-02'));
