export function isValidTestItem(item: { qty: string; price: string }) {
  const price = Number(item.price.replace(",", "."));
  return (
    /^\d+$/.test(item.qty) &&
    Number(item.qty) > 0 &&
    Number(item.qty) <= 9999 &&
    item.price.trim() !== "" &&
    Number.isFinite(price) &&
    price >= 0
  );
}
