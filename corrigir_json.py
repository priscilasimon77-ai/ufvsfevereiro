#!/usr/bin/env python3
import json
import math

# Carregar JSON
with open('/home/ubuntu/dados_dashboard.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Função para substituir NaN por null
def replace_nan(obj):
    if isinstance(obj, dict):
        return {k: replace_nan(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [replace_nan(item) for item in obj]
    elif isinstance(obj, float) and math.isnan(obj):
        return None
    else:
        return obj

# Aplicar substituição
data_clean = replace_nan(data)

# Salvar JSON corrigido
with open('/home/ubuntu/dashboard-usinas-fotovoltaicas/client/public/dados_dashboard.json', 'w', encoding='utf-8') as f:
    json.dump(data_clean, f, ensure_ascii=False, indent=2)

print("JSON corrigido e salvo com sucesso!")
