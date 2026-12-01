const CardItemName = ({ children }) => {
    return (
        <span
            style={{
                fontWeight: 700,
                fontSize: 14,
                lineHeight: 1.25,
                color: "var(--fg)",
                display: "block",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
            }}
        >
            {children}
        </span>
    );
};

export default CardItemName;