type SaleForCommission = {
  status: string;
  commissionAmount: number | null;
  payoutId: string | null;
};

/** Venta entregada, con comisión calculada y todavía sin pagar. */
export function isCollectable(sale: SaleForCommission): boolean {
  return sale.status === "ENTREGADO" && sale.payoutId === null && sale.commissionAmount !== null;
}

/**
 * - earned: comisión de todas las ventas con entrega confirmada.
 * - toCollect: la parte de earned que todavía no se pagó.
 * - unconfirmed: la de ventas en curso; recién cuenta cuando se confirme la entrega.
 */
export function summarizeCommissions(sales: SaleForCommission[]) {
  let earned = 0;
  let toCollect = 0;
  let unconfirmed = 0;
  for (const sale of sales) {
    if (sale.status === "CANCELADO") continue;
    const amount = sale.commissionAmount ?? 0;
    if (sale.status === "ENTREGADO") {
      earned += amount;
      if (isCollectable(sale)) toCollect += amount;
    } else {
      unconfirmed += amount;
    }
  }
  return { earned, toCollect, unconfirmed };
}
