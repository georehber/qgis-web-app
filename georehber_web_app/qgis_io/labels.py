from qgis.core import QgsExpression, QgsExpressionContext, QgsRuleBasedLabeling

from .symbols import color, size


def _config(settings, extra=None):
    fmt = settings.format()
    buf = fmt.buffer()
    px = size(fmt.size(), fmt.sizeUnit())
    font = fmt.font()
    out = {"boy": px if isinstance(px, (int, float)) else 13, "renk": color(fmt.color(), fmt.opacity()),
           "aile": font.family(), "kalin": font.bold() or "bold" in fmt.namedStyle().lower(), "egik": font.italic()}
    if buf.enabled():
        w = size(buf.size(), buf.sizeUnit())
        out["hale"] = {"renk": color(buf.color(), buf.opacity()), "gen": w if isinstance(w, (int, float)) else 1}
    if settings.scaleVisibility:
        out["olcek"] = [settings.minimumScale, settings.maximumScale]
    if extra is not None and extra.dependsOnScale():
        out["olcek"] = [extra.minimumScale(), extra.maximumScale()]
    return out


class LabelReader:
    def __init__(self, layer, context):
        self.rules = []
        labeling = layer.labeling() if layer.labelsEnabled() else None
        if labeling is None:
            return
        if isinstance(labeling, QgsRuleBasedLabeling):
            for rule in labeling.rootRule().descendants():
                settings = rule.settings()
                if rule.active() and settings is not None:
                    self._add(settings, context, None if rule.isElse() else rule.filterExpression(), rule)
        else:
            self._add(labeling.settings(), context, "", None)

    def _add(self, settings, context, condition, rule):
        if not settings.drawLabels or not settings.fieldName:
            return
        text = settings.fieldName if settings.isExpression else QgsExpression.quotedColumnRef(settings.fieldName)
        expr = QgsExpression(text)
        expr.prepare(context)
        test = None
        if condition:
            test = QgsExpression(condition)
            test.prepare(context)
        self.rules.append((_config(settings, rule), expr, test, settings.wrapChar,
                           settings.decimals if settings.formatNumbers else None))

    def configs(self):
        return [r[0] for r in self.rules]

    def text(self, context: QgsExpressionContext):
        for i, (_, expr, test, wrap, decimals) in enumerate(self.rules):
            if test is not None and not test.evaluate(context):
                continue
            value = expr.evaluate(context)
            if expr.hasEvalError() or value is None or str(value) in ("", "NULL"):
                continue
            if decimals is not None and isinstance(value, (int, float)):
                value = f"{value:.{decimals}f}"
            value = str(value)
            return i, value.replace(wrap, "\n") if wrap else value
        return None
