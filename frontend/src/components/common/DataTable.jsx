import { useTranslation } from '../../hooks/useTranslation';

export function DataTable({
  columns = [],
  rows = [],
  rowKey = 'id',
  selectedKey,
  onRowClick,
  emptyMessage,
}) {
  const { t } = useTranslation();

  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ textAlign: 'center', padding: '20px 8px' }}>
                {emptyMessage || t('common.noResults')}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const keyVal = row[rowKey];
              const isSelected = selectedKey && keyVal === selectedKey;
              return (
                <tr
                  key={keyVal}
                  className={isSelected ? 'selected-row' : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  style={onRowClick ? { cursor: 'pointer' } : undefined}
                >
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
