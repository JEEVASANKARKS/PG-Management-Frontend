import { TestBed } from '@angular/core/testing';

import { UiDataTableComponent } from './ui-data-table.component';
import { UiDataTableColumn } from './ui-data.types';

interface Row { id: string; name: string; due: number; }

describe('UiDataTableComponent', () => {
  it('sorts rows and emits the sort direction', async () => {
    await TestBed.configureTestingModule({ imports: [UiDataTableComponent] }).compileComponents();
    const fixture = TestBed.createComponent(UiDataTableComponent<Row>);
    const columns: UiDataTableColumn<Row>[] = [{ key: 'name', label: 'Name', sortable: true }];
    fixture.componentRef.setInput('columns', columns);
    fixture.componentRef.setInput('rows', [{ id: '2', name: 'Zara', due: 20 }, { id: '1', name: 'Asha', due: 10 }]);
    fixture.detectChanges();

    fixture.componentInstance.sort('name');
    fixture.detectChanges();
    expect(fixture.componentInstance.sortedRows().map((row) => row.name)).toEqual(['Asha', 'Zara']);

    fixture.componentInstance.sort('name');
    fixture.detectChanges();
    expect(fixture.componentInstance.sortedRows().map((row) => row.name)).toEqual(['Zara', 'Asha']);
  });

  it('emits selected rows', async () => {
    await TestBed.configureTestingModule({ imports: [UiDataTableComponent] }).compileComponents();
    const fixture = TestBed.createComponent(UiDataTableComponent<Row>);
    fixture.componentRef.setInput('columns', [{ key: 'name', label: 'Name' }] as UiDataTableColumn<Row>[]);
    fixture.componentRef.setInput('rowId', 'id');
    fixture.componentRef.setInput('selectable', true);
    const rows = [{ id: '1', name: 'Asha', due: 10 }];
    fixture.componentRef.setInput('rows', rows);
    fixture.detectChanges();

    let selected: Row[] = [];
    fixture.componentInstance.selectionChange.subscribe((value) => { selected = value; });
    fixture.componentInstance.toggleRow(rows[0]);
    expect(selected).toEqual(rows);
  });
});
