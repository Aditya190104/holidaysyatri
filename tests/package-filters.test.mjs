import test from 'node:test';
import assert from 'node:assert/strict';
import {destinations} from '../src/lib/catalogue.ts';
import {allPackages} from '../src/lib/packages.ts';
import {priceFor} from '../src/lib/package-offers.ts';
import {packageFilters} from '../src/lib/package-filters.ts';

const now=Date.now();
const price=t=>'price' in t?priceFor(t,now).price:t.proposedPrice;
const unique=values=>[...new Set(values)].sort((a,b)=>a-b);

for(const place of ['',...destinations.map(d=>d.id)]){
  test(`Filter options and results in either selection order: ${place||'all destinations'}`,()=>{
    const trips=allPackages.filter(t=>!place||t.place===place).sort((a,b)=>price(a)-price(b));
    assert.ok(trips.length);
    const initial=packageFilters(place,'','',now);
    assert.deepEqual(initial.matches,trips);
    assert.deepEqual(initial.budgets,unique(trips.map(price)));
    assert.deepEqual(initial.durations,unique(trips.map(t=>t.nights)));
    for(const nights of ['',...initial.durations]){
      const byLength=trips.filter(t=>!nights||t.nights===nights);
      assert.deepEqual(packageFilters(place,String(nights),'',now).budgets,unique(byLength.map(price)));
      for(const cap of ['',...initial.budgets]){
        const affordable=trips.filter(t=>!cap||price(t)<=cap);
        const expected=affordable.filter(t=>!nights||t.nights===nights);
        const result=packageFilters(place,String(nights),String(cap),now);
        assert.deepEqual(result.matches,expected);
        assert.deepEqual(result.durations,unique(affordable.map(t=>t.nights)));
        if(expected.length&&cap)assert.ok(result.budgets.includes(cap));
        for(const budget of result.budgets){
          assert.ok(initial.budgets.includes(budget));
          assert.ok(byLength.some(t=>price(t)<=budget));
        }
      }
    }
  });
}

test('Manali rejects one night and suggests a real starting price for a stale budget',()=>{
  const result=packageFilters('manali','','12999',now);
  assert.deepEqual(result.durations,[3]);
  assert.deepEqual(result.matches.map(t=>t.slug),['mountain-escape']);
  const stale=packageFilters('manali','4','12999',now);
  assert.equal(stale.matches.length,0);
  assert.equal(stale.minimum,price(allPackages.find(t=>t.slug==='cedars-and-valleys')));
});
