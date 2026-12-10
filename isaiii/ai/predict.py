import json
import sys
from collections import Counter
from datetime import datetime


def build_insights(records):
    orders = [record for record in records if record.get("resource") == "orders"]
    materials = [record for record in records if record.get("resource") == "materials"]
    production = [record for record in records if record.get("resource") == "production"]
    inspections = [record for record in records if record.get("resource") == "quality"]
    insights = []

    product_totals = Counter()
    product_by_month = {}
    for order in orders:
        product = str(order.get("product", "")).strip()
        try:
            quantity = float(order.get("quantity", 0))
        except (TypeError, ValueError):
            quantity = 0
        if product and quantity > 0:
            product_totals[product] += quantity
            try:
                date = datetime.fromisoformat(str(order.get("createdAt", "")).replace("Z", "+00:00"))
                month = date.year * 12 + date.month
                product_by_month.setdefault(product, Counter())[month] += quantity
            except ValueError:
                pass
    if product_totals:
        product, quantity = product_totals.most_common(1)[0]
        monthly = product_by_month.get(product, Counter())
        periods = sorted(monthly)
        if len(periods) >= 2:
            previous, latest = monthly[periods[-2]], monthly[periods[-1]]
            forecast = max(0, round(latest + latest - previous))
            direction = "trending up" if latest > previous else "steady or easing"
        elif periods:
            forecast = round(monthly[periods[-1]])
            direction = "an early estimate"
        else:
            forecast = round(quantity / max(len(orders), 1))
            direction = "an early estimate"
        insights.append({
            "category": "Demand forecast",
            "title": f"{product} demand is {direction}",
            "description": (
                f"Based on {len(orders)} recorded orders, next month's simple estimate for "
                f"{product} is about {forecast} units. Recorded quantity so far: {quantity:g}. "
                "Check material availability before confirming production."
            ),
            "priority": "High" if len(periods) >= 2 and latest > previous else "Medium",
        })

    low_stock = []
    for material in materials:
        try:
            stock = float(material.get("stock", 0))
            minimum = float(material.get("minimum", 0))
        except (TypeError, ValueError):
            continue
        if minimum > 0 and stock <= minimum:
            low_stock.append((material.get("name", "A material"), stock, minimum))
    if low_stock:
        name, stock, minimum = sorted(low_stock, key=lambda item: item[1] / item[2])[0]
        insights.append({
            "category": "Inventory watch",
            "title": f"{name} is at or below its minimum",
            "description": (
                f"Current stock is {stock:g} against a minimum of {minimum:g}. "
                "Review supplier lead time and planned production before placing a reorder."
            ),
            "priority": "High",
        })

    stage_counts = Counter(str(item.get("stage", "Unscheduled")) for item in production)
    if production:
        stage, count = stage_counts.most_common(1)[0]
        insights.append({
            "category": "Production planning",
            "title": f"{count} production plan(s) are in {stage.lower()}",
            "description": (
                f"Of {len(production)} recorded production plans, {count} are in {stage.lower()}. "
                "Review due dates and artisan availability to keep customer commitments on track."
            ),
            "priority": "Medium",
        })

    if inspections:
        rejected = sum(
            1 for item in inspections
            if str(item.get("result", "")).lower() in {"rejected", "needs rework"}
        )
        rate = rejected / len(inspections)
        if rate > 0:
            insights.append({
                "category": "Quality trend",
                "title": f"{rate:.0%} of recorded inspections need follow-up",
                "description": (
                    f"{rejected} of {len(inspections)} inspections were rejected or needed rework. "
                    "Compare inspection notes to spot a recurring process issue."
                ),
                "priority": "Medium" if rate < 0.2 else "High",
            })

    if not insights:
        insights = [{
            "category": "Getting started",
            "title": "Add a few records to unlock useful forecasts",
            "description": (
                "Add recent orders, material levels and production plans. Kottravai will "
                "use those records to surface demand, stock and scheduling signals."
            ),
            "priority": "Low",
        }]
    return {"insights": insights, "model": "transparent-rules-v1"}


def main():
    try:
        records = json.load(sys.stdin)
        if not isinstance(records, list):
            raise ValueError("Expected a JSON array of records.")
        print(json.dumps(build_insights(records)))
    except Exception as error:
        print(str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
