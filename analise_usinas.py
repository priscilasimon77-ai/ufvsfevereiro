#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Análise de Geração de Usinas Fotovoltaicas - Fevereiro 2026
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime
import json

# Configuração de estilo
plt.style.use('seaborn-v0_8-darkgrid')
plt.rcParams['font.family'] = 'DejaVu Sans'
plt.rcParams['font.size'] = 10
plt.rcParams['figure.dpi'] = 100

# Carregar dados
print("Carregando dados...")
df_dados = pd.read_excel('/home/ubuntu/upload/GeracaoUsinas.xlsx', sheet_name='DADOS')
df_clientes = pd.read_excel('/home/ubuntu/upload/GeracaoUsinas.xlsx', sheet_name='Clientes')
df_estimada = pd.read_excel('/home/ubuntu/upload/GeracaoUsinas.xlsx', sheet_name='Geração Estimada Usinas')

# Converter coluna DATA para datetime
df_dados['DATA'] = pd.to_datetime(df_dados['DATA'])

# Filtrar dados de fevereiro 2026
df_fev_2026 = df_dados[(df_dados['MÊS'] == 2) & (df_dados['ANO'] == 2026)].copy()

print(f"Total de registros em fevereiro 2026: {len(df_fev_2026)}")
print(f"Período: {df_fev_2026['DATA'].min()} a {df_fev_2026['DATA'].max()}")

# ============================================
# 1. ANÁLISE GERAL
# ============================================

# Estatísticas gerais
total_geracao_fev = df_fev_2026['GERAÇÃO'].sum()
media_geracao_diaria = df_fev_2026.groupby('DATA')['GERAÇÃO'].sum().mean()
usinas_ativas = df_fev_2026['USINA'].nunique()

print("\n=== ESTATÍSTICAS GERAIS - FEVEREIRO 2026 ===")
print(f"Total de geração: {total_geracao_fev:,.2f} kWh")
print(f"Média de geração diária: {media_geracao_diaria:,.2f} kWh/dia")
print(f"Número de usinas ativas: {usinas_ativas}")

# ============================================
# 2. ANÁLISE POR USINA
# ============================================

# Geração total por usina
geracao_por_usina = df_fev_2026.groupby('USINA').agg({
    'GERAÇÃO': 'sum',
    'GERAÇÃO DIÁRIA ESTIMADA': 'mean',
    'CAPACIDADE INSTALADA (kW/p)': 'first',
    'CLIENTE': 'first',
    'ESTADO': 'first',
    'TIPO': 'first',
    'PROJETO': 'first'
}).reset_index()

# Calcular percentual de geração vs estimada
geracao_por_usina['% vs Estimada'] = (geracao_por_usina['GERAÇÃO'] / 
                                       (geracao_por_usina['GERAÇÃO DIÁRIA ESTIMADA'] * 28)) * 100

# Ordenar por geração total
geracao_por_usina = geracao_por_usina.sort_values('GERAÇÃO', ascending=False)

print("\n=== TOP 10 USINAS POR GERAÇÃO ===")
print(geracao_por_usina[['USINA', 'GERAÇÃO', 'CAPACIDADE INSTALADA (kW/p)', 'CLIENTE']].head(10).to_string(index=False))

# ============================================
# 3. ANÁLISE POR CLIENTE
# ============================================

geracao_por_cliente = df_fev_2026.groupby('CLIENTE').agg({
    'GERAÇÃO': 'sum',
    'USINA': 'nunique'
}).reset_index()
geracao_por_cliente.columns = ['CLIENTE', 'GERAÇÃO TOTAL', 'NÚMERO DE USINAS']
geracao_por_cliente = geracao_por_cliente.sort_values('GERAÇÃO TOTAL', ascending=False)

print("\n=== GERAÇÃO POR CLIENTE ===")
print(geracao_por_cliente.to_string(index=False))

# ============================================
# 4. ANÁLISE POR ESTADO
# ============================================

geracao_por_estado = df_fev_2026.groupby('ESTADO').agg({
    'GERAÇÃO': 'sum',
    'USINA': 'nunique'
}).reset_index()
geracao_por_estado.columns = ['ESTADO', 'GERAÇÃO TOTAL', 'NÚMERO DE USINAS']
geracao_por_estado = geracao_por_estado.sort_values('GERAÇÃO TOTAL', ascending=False)

print("\n=== GERAÇÃO POR ESTADO ===")
print(geracao_por_estado.to_string(index=False))

# ============================================
# 5. ANÁLISE POR TIPO DE SISTEMA
# ============================================

geracao_por_tipo = df_fev_2026.groupby('TIPO').agg({
    'GERAÇÃO': 'sum',
    'USINA': 'nunique'
}).reset_index()
geracao_por_tipo.columns = ['TIPO', 'GERAÇÃO TOTAL', 'NÚMERO DE USINAS']

print("\n=== GERAÇÃO POR TIPO DE SISTEMA ===")
print(geracao_por_tipo.to_string(index=False))

# ============================================
# 6. ANÁLISE DE PROBLEMAS E OBSERVAÇÕES
# ============================================

# Filtrar registros com problemas
df_problemas = df_fev_2026[df_fev_2026['Observação'].notna() & 
                            (df_fev_2026['Observação'] != 'Sem observações')].copy()

problemas_por_usina = df_problemas.groupby('USINA').agg({
    'Observação': lambda x: list(set(x)),
    'GERAÇÃO': 'sum',
    'DATA': 'count'
}).reset_index()
problemas_por_usina.columns = ['USINA', 'PROBLEMAS', 'GERAÇÃO TOTAL', 'DIAS COM PROBLEMA']

print(f"\n=== USINAS COM PROBLEMAS ({len(problemas_por_usina)} usinas) ===")
print(problemas_por_usina.to_string(index=False))

# ============================================
# 7. ANÁLISE TEMPORAL
# ============================================

geracao_diaria = df_fev_2026.groupby('DATA')['GERAÇÃO'].sum().reset_index()
geracao_diaria.columns = ['DATA', 'GERAÇÃO TOTAL']

print("\n=== GERAÇÃO DIÁRIA ===")
print(geracao_diaria.to_string(index=False))

# ============================================
# 8. SALVAR DADOS PROCESSADOS
# ============================================

# Salvar em JSON para uso na web
dados_dashboard = {
    'resumo': {
        'total_geracao': float(total_geracao_fev),
        'media_diaria': float(media_geracao_diaria),
        'usinas_ativas': int(usinas_ativas),
        'periodo': f"{df_fev_2026['DATA'].min().strftime('%d/%m/%Y')} a {df_fev_2026['DATA'].max().strftime('%d/%m/%Y')}"
    },
    'geracao_por_cliente': geracao_por_cliente.to_dict('records'),
    'geracao_por_estado': geracao_por_estado.to_dict('records'),
    'geracao_por_tipo': geracao_por_tipo.to_dict('records'),
    'top_usinas': geracao_por_usina[['USINA', 'GERAÇÃO', 'CAPACIDADE INSTALADA (kW/p)', 
                                      'CLIENTE', 'ESTADO', '% vs Estimada']].head(20).to_dict('records'),
    'geracao_diaria': geracao_diaria.to_dict('records'),
    'problemas': problemas_por_usina.to_dict('records')
}

with open('/home/ubuntu/dados_dashboard.json', 'w', encoding='utf-8') as f:
    json.dump(dados_dashboard, f, ensure_ascii=False, indent=2, default=str)

# Salvar CSVs
geracao_por_usina.to_csv('/home/ubuntu/geracao_por_usina_fev2026.csv', index=False, encoding='utf-8')
geracao_por_cliente.to_csv('/home/ubuntu/geracao_por_cliente_fev2026.csv', index=False, encoding='utf-8')
geracao_por_estado.to_csv('/home/ubuntu/geracao_por_estado_fev2026.csv', index=False, encoding='utf-8')
geracao_diaria.to_csv('/home/ubuntu/geracao_diaria_fev2026.csv', index=False, encoding='utf-8')

print("\n✓ Dados processados e salvos com sucesso!")
print("  - dados_dashboard.json")
print("  - geracao_por_usina_fev2026.csv")
print("  - geracao_por_cliente_fev2026.csv")
print("  - geracao_por_estado_fev2026.csv")
print("  - geracao_diaria_fev2026.csv")
