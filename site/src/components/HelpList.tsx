type HelpListProps = {
    items: string[];
};

type Segment = { header?: string; items: string[] };

function toSegments(items: string[]): Segment[] {
    return items.reduce<Segment[]>((acc, item) => {
        if (item.startsWith('## ')) {
            acc.push({ header: item.slice(3), items: [] });
        } else {
            if (acc.length === 0) acc.push({ items: [] });
            acc[acc.length - 1].items.push(item);
        }
        return acc;
    }, []);
}

export function HelpList({ items }: HelpListProps) {
    const segments = toSegments(items);
    return (
        <>
            {segments.map((seg, i) => (
                <div className="help-subsection" key={`${i}-${seg.header ?? 'seg'}`}>
                    {seg.header && <h3 className="help-subsection-header">{seg.header}</h3>}
                    {seg.items.length > 0 && (
                        <ul>
                            {seg.items.map((item, idx) => <li key={`${idx}-${item.slice(0, 24)}`}>{item}</li>)}
                        </ul>
                    )}
                </div>
            ))}
        </>
    );
}
