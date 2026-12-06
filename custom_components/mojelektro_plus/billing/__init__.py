"""Electricity billing: tariffs, the Slovenian tariff calendar, costs and forecasts.

Everything in this package except ``manager.py`` and ``providers/selectra.py``
is pure Python with no Home Assistant dependency, so the billing engine can be
tested on its own. Money is calculated with :class:`decimal.Decimal`.
"""
