#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Criação de Visualizações para Dashboard de Usinas Fotovoltaicas
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import json

# Configuração de estilo
plt.style.use('seaborn-v0_8-whitegrid')
sns.set_palette("husl")

# Configurar fonte
plt.rcParams['font.family'] = 'DejaVu Sans'
plt.rcParams['font.size'] = 11
plt.rcParams['figure.dpi'] = 100
plt.rcParams['axes.labelsize'] = 12
plt.rcParams['axes.titlesize'] = 14
plt.rcParams['xtick.labelsize'] = 10
plt.rcParams['ytick.labelsize'] = 10
plt.rcParams['legend.fontsize'] = 10

# Carregar dados processados
print("Carregando dados processados...")
with open('/home/ubuntu/dados_dashboard.json', 'r', encoding='utf-8') as f:
    dados = json.load(f)

df_geracao_diaria = pd.DataFrame(dados['geracao_diaria'])
df_geracao_diaria['DATA'] = pd.to_datetime(df_geracao_diaria['DATA'])

df_clientes = pd.DataFrame(dados['geracao_por_cliente'])
df_estados = pd.DataFrame(dados['geracao_por_estado'])
df_tipos = pd.DataFrame(dados['geracao_por_tipo'])
df_top_usinas = pd.DataFrame(dados['top_usinas'])

# ============================================
# 1. GRÁFICO DE GERAÇÃO DIÁRIA
# ============================================
print("Criando gráfico de geração diária...")
fig, ax = plt.subplots(figsize=(14, 6))

ax.plot(df_geracao_diaria['DATA'], df_geracao_diaria['GERAÇÃO TOTAL'] / 1000, 
        marker='o', linewidth=2.5, markersize=8, color='#FF6B35', label='Geração Diária')

# Adicionar linha de média
media = df_geracao_diaria['GERAÇÃO TOTAL'].mean() / 1000
ax.axhline(y=media, color='#004E89', linestyle='--', linewidth=2, 
           label=f'Média: {media:.1f} MWh')

ax.set_xlabel('Data', fontweight='bold')
ax.set_ylabel('Geração (MWh)', fontweight='bold')
ax.set_title('Geração Diária de Energia - Fevereiro 2026', fontweight='bold', fontsize=16, pad=20)
ax.legend(loc='best', frameon=True, shadow=True)
ax.grid(True, alpha=0.3)

# Formatar eixo x
import matplotlib.dates as mdates
ax.xaxis.set_major_formatter(mdates.DateFormatter('%d/%m'))
plt.xticks(rotation=45, ha='right')

plt.tight_layout()
plt.savefig('/home/ubuntu/grafico_geracao_diaria.png', dpi=150, bbox_inches='tight')
plt.close()

# ============================================
# 2. GRÁFICO DE GERAÇÃO POR CLIENTE
# ============================================
print("Criando gráfico de geração por cliente...")
fig, ax = plt.subplots(figsize=(12, 7))

cores = ['#FF6B35', '#004E89', '#F7B801', '#6A994E', '#BC4749', '#A7C957']
bars = ax.barh(df_clientes['CLIENTE'], df_clientes['GERAÇÃO TOTAL'] / 1000, color=cores)

# Adicionar valores nas barras
for i, bar in enumerate(bars):
    width = bar.get_width()
    ax.text(width, bar.get_y() + bar.get_height()/2, 
            f'{width:.1f} MWh', 
            ha='left', va='center', fontweight='bold', fontsize=10, 
            bbox=dict(boxstyle='round,pad=0.3', facecolor='white', alpha=0.8))

ax.set_xlabel('Geração Total (MWh)', fontweight='bold')
ax.set_ylabel('Cliente', fontweight='bold')
ax.set_title('Geração de Energia por Cliente - Fevereiro 2026', fontweight='bold', fontsize=16, pad=20)
ax.grid(axis='x', alpha=0.3)

plt.tight_layout()
plt.savefig('/home/ubuntu/grafico_geracao_cliente.png', dpi=150, bbox_inches='tight')
plt.close()

# ============================================
# 3. GRÁFICO DE GERAÇÃO POR ESTADO (TOP 10)
# ============================================
print("Criando gráfico de geração por estado...")
df_estados_top = df_estados.head(10)

fig, ax = plt.subplots(figsize=(12, 8))

cores_estados = plt.cm.Spectral(np.linspace(0.2, 0.8, len(df_estados_top)))
bars = ax.barh(df_estados_top['ESTADO'], df_estados_top['GERAÇÃO TOTAL'] / 1000, color=cores_estados)

# Adicionar valores nas barras
for i, bar in enumerate(bars):
    width = bar.get_width()
    ax.text(width, bar.get_y() + bar.get_height()/2, 
            f'{width:.1f}', 
            ha='left', va='center', fontweight='bold', fontsize=9,
            bbox=dict(boxstyle='round,pad=0.3', facecolor='white', alpha=0.8))

ax.set_xlabel('Geração Total (MWh)', fontweight='bold')
ax.set_ylabel('Estado', fontweight='bold')
ax.set_title('Top 10 Estados por Geração de Energia - Fevereiro 2026', fontweight='bold', fontsize=16, pad=20)
ax.grid(axis='x', alpha=0.3)

plt.tight_layout()
plt.savefig('/home/ubuntu/grafico_geracao_estado.png', dpi=150, bbox_inches='tight')
plt.close()

# ============================================
# 4. GRÁFICO DE PIZZA - TIPO DE SISTEMA
# ============================================
print("Criando gráfico de tipo de sistema...")
fig, ax = plt.subplots(figsize=(10, 8))

cores_tipos = ['#FF6B35', '#004E89']
explode = (0.05, 0)

wedges, texts, autotexts = ax.pie(df_tipos['GERAÇÃO TOTAL'], 
                                    labels=df_tipos['TIPO'],
                                    autopct='%1.1f%%',
                                    startangle=90,
                                    colors=cores_tipos,
                                    explode=explode,
                                    shadow=True,
                                    textprops={'fontsize': 12, 'fontweight': 'bold'})

# Melhorar aparência dos textos
for autotext in autotexts:
    autotext.set_color('white')
    autotext.set_fontsize(14)
    autotext.set_fontweight('bold')

ax.set_title('Distribuição de Geração por Tipo de Sistema - Fevereiro 2026', 
             fontweight='bold', fontsize=16, pad=20)

# Adicionar legenda com valores
legend_labels = [f"{tipo}: {valor/1000:.1f} MWh" 
                 for tipo, valor in zip(df_tipos['TIPO'], df_tipos['GERAÇÃO TOTAL'])]
ax.legend(legend_labels, loc='best', frameon=True, shadow=True, fontsize=11)

plt.tight_layout()
plt.savefig('/home/ubuntu/grafico_tipo_sistema.png', dpi=150, bbox_inches='tight')
plt.close()

# ============================================
# 5. GRÁFICO DE TOP 15 USINAS
# ============================================
print("Criando gráfico de top usinas...")
df_top15 = df_top_usinas.head(15)

fig, ax = plt.subplots(figsize=(14, 9))

cores_usinas = plt.cm.viridis(np.linspace(0.2, 0.9, len(df_top15)))
bars = ax.barh(df_top15['USINA'], df_top15['GERAÇÃO'] / 1000, color=cores_usinas)

# Adicionar valores nas barras
for i, bar in enumerate(bars):
    width = bar.get_width()
    ax.text(width, bar.get_y() + bar.get_height()/2, 
            f'{width:.1f}', 
            ha='left', va='center', fontweight='bold', fontsize=9,
            bbox=dict(boxstyle='round,pad=0.3', facecolor='white', alpha=0.8))

ax.set_xlabel('Geração Total (MWh)', fontweight='bold')
ax.set_ylabel('Usina', fontweight='bold')
ax.set_title('Top 15 Usinas por Geração de Energia - Fevereiro 2026', fontweight='bold', fontsize=16, pad=20)
ax.grid(axis='x', alpha=0.3)

plt.tight_layout()
plt.savefig('/home/ubuntu/grafico_top_usinas.png', dpi=150, bbox_inches='tight')
plt.close()

# ============================================
# 6. GRÁFICO COMBINADO - RESUMO EXECUTIVO
# ============================================
print("Criando dashboard resumo executivo...")
fig = plt.figure(figsize=(18, 12))
gs = fig.add_gridspec(3, 3, hspace=0.3, wspace=0.3)

# Painel 1: Geração Diária
ax1 = fig.add_subplot(gs[0, :])
ax1.plot(df_geracao_diaria['DATA'], df_geracao_diaria['GERAÇÃO TOTAL'] / 1000, 
         marker='o', linewidth=2.5, markersize=7, color='#FF6B35')
media = df_geracao_diaria['GERAÇÃO TOTAL'].mean() / 1000
ax1.axhline(y=media, color='#004E89', linestyle='--', linewidth=2, 
            label=f'Média: {media:.1f} MWh')
ax1.set_title('Geração Diária', fontweight='bold', fontsize=14)
ax1.set_xlabel('Data', fontweight='bold')
ax1.set_ylabel('Geração (MWh)', fontweight='bold')
ax1.legend(loc='best')
ax1.grid(True, alpha=0.3)
ax1.xaxis.set_major_formatter(mdates.DateFormatter('%d/%m'))
plt.setp(ax1.xaxis.get_majorticklabels(), rotation=45, ha='right')

# Painel 2: Geração por Cliente
ax2 = fig.add_subplot(gs[1, :2])
cores = ['#FF6B35', '#004E89', '#F7B801', '#6A994E', '#BC4749', '#A7C957']
ax2.barh(df_clientes['CLIENTE'], df_clientes['GERAÇÃO TOTAL'] / 1000, color=cores)
ax2.set_title('Geração por Cliente', fontweight='bold', fontsize=14)
ax2.set_xlabel('Geração (MWh)', fontweight='bold')
ax2.grid(axis='x', alpha=0.3)

# Painel 3: Tipo de Sistema
ax3 = fig.add_subplot(gs[1, 2])
cores_tipos = ['#FF6B35', '#004E89']
ax3.pie(df_tipos['GERAÇÃO TOTAL'], labels=df_tipos['TIPO'], autopct='%1.1f%%',
        startangle=90, colors=cores_tipos, textprops={'fontsize': 10, 'fontweight': 'bold'})
ax3.set_title('Tipo de Sistema', fontweight='bold', fontsize=14)

# Painel 4: Top 8 Estados
ax4 = fig.add_subplot(gs[2, :])
df_estados_top8 = df_estados.head(8)
cores_estados = plt.cm.Spectral(np.linspace(0.2, 0.8, len(df_estados_top8)))
ax4.bar(df_estados_top8['ESTADO'], df_estados_top8['GERAÇÃO TOTAL'] / 1000, color=cores_estados)
ax4.set_title('Top 8 Estados por Geração', fontweight='bold', fontsize=14)
ax4.set_xlabel('Estado', fontweight='bold')
ax4.set_ylabel('Geração (MWh)', fontweight='bold')
ax4.grid(axis='y', alpha=0.3)
plt.setp(ax4.xaxis.get_majorticklabels(), rotation=45, ha='right')

# Título geral
fig.suptitle('Dashboard de Geração de Usinas Fotovoltaicas - Fevereiro 2026', 
             fontsize=20, fontweight='bold', y=0.98)

plt.savefig('/home/ubuntu/dashboard_resumo_executivo.png', dpi=150, bbox_inches='tight')
plt.close()

print("\n✓ Visualizações criadas com sucesso!")
print("  - grafico_geracao_diaria.png")
print("  - grafico_geracao_cliente.png")
print("  - grafico_geracao_estado.png")
print("  - grafico_tipo_sistema.png")
print("  - grafico_top_usinas.png")
print("  - dashboard_resumo_executivo.png")
