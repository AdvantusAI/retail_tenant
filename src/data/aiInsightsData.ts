// AI Insights data from CSV
export interface AIInsight {
  fechaAccion: string;
  tipo: string;
  prioridad: string;
  sku: string;
  mensaje: string;
  impacto: string;
  accionSugerida: string;
}

// CSV data parsed - all rows from df_ai_insights.csv
export const aiInsightsCSVData = `230,2025-11-20,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (4 ítems),La Orden del 2025-11-20 inflada 23.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
0,2025-11-20,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-20: Mover 10 uds de 219 a 363. (Evita Compra),Ahorro: $264.00,Crear STO
231,2025-11-21,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (9 ítems),La Orden del 2025-11-21 inflada 21.5x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
1,2025-11-21,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-21: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
232,2025-11-22,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (13 ítems),La Orden del 2025-11-22 inflada 14.8x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
2,2025-11-22,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-22: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
3,2025-11-22,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-22: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
233,2025-11-23,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (17 ítems),La Orden del 2025-11-23 inflada 12.9x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
4,2025-11-23,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-23: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
5,2025-11-23,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-23: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
6,2025-11-23,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-23: Mover 10 uds de 219 a 363. (Evita Compra),Ahorro: $264.00,Crear STO
234,2025-11-24,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (22 ítems),La Orden del 2025-11-24 inflada 11.8x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
7,2025-11-24,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-24: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
8,2025-11-24,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-24: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
9,2025-11-24,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-24: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
10,2025-11-24,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-24: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
235,2025-11-25,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (22 ítems),La Orden del 2025-11-25 inflada 11.0x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
11,2025-11-25,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-25: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
12,2025-11-25,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-25: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
13,2025-11-25,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-25: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
18,2025-11-26,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-11-26: Mover 108.0 uds de 206 a 109. (Evita Compra),Ahorro: $7,072.92,Crear STO
236,2025-11-26,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (27 ítems),La Orden del 2025-11-26 inflada 8.8x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
14,2025-11-26,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-26: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
15,2025-11-26,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-26: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
16,2025-11-26,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-26: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
17,2025-11-26,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-26: Mover 10 uds de 219 a 363. (Evita Compra),Ahorro: $264.00,Crear STO
237,2025-11-27,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (28 ítems),La Orden del 2025-11-27 inflada 7.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
19,2025-11-27,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-27: Mover 5 uds de 520 a 219. (Evita Compra),Ahorro: $151.95,Crear STO
20,2025-11-27,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-27: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
21,2025-11-27,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-27: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
22,2025-11-27,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-27: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
28,2025-11-28,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-11-28: Mover 72.0 uds de 206 a 109. (Evita Compra),Ahorro: $4,715.28,Crear STO
238,2025-11-28,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (34 ítems),La Orden del 2025-11-28 inflada 5.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
23,2025-11-28,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-28: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
24,2025-11-28,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-28: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
25,2025-11-28,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-28: Mover 10 uds de 219 a 206. (Evita Compra),Ahorro: $264.00,Crear STO
26,2025-11-28,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-28: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
27,2025-11-28,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-28: Mover 10 uds de 219 a 381. (Evita Compra),Ahorro: $264.00,Crear STO
29,2025-11-28,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-28: Mover 10 uds de 219 a 520. (Evita Compra),Ahorro: $264.00,Crear STO
35,2025-11-29,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-11-29: Mover 48.0 uds de 206 a 109. (Evita Compra),Ahorro: $3,143.52,Crear STO
37,2025-11-29,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-11-29: Mover 192.0 uds de 363 a 520. (Evita Compra),Ahorro: $12,681.60,Crear STO
239,2025-11-29,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (33 ítems),La Orden del 2025-11-29 inflada 3.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
30,2025-11-29,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-29: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
31,2025-11-29,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-29: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
32,2025-11-29,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-29: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
33,2025-11-29,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-29: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
34,2025-11-29,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-29: Mover 10 uds de 219 a 363. (Evita Compra),Ahorro: $264.00,Crear STO
36,2025-11-29,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-29: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
43,2025-11-30,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-11-30: Mover 192.0 uds de 363 a 520. (Evita Compra),Ahorro: $12,681.60,Crear STO
240,2025-11-30,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (33 ítems),La Orden del 2025-11-30 inflada 4.0x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
38,2025-11-30,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-30: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
39,2025-11-30,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-30: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
40,2025-11-30,🔄 Oportunidad de Transferencia,MEDIA,242891000,El 2025-11-30: Mover 4.0 uds de 219 a 411. (Evita Compra),Ahorro: $186.44,Crear STO
41,2025-11-30,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-11-30: Mover 10 uds de 219 a 473. (Evita Compra),Ahorro: $264.00,Crear STO
42,2025-11-30,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-11-30: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
46,2025-12-01,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-01: Mover 36.0 uds de 206 a 411. (Evita Compra),Ahorro: $2,357.64,Crear STO
53,2025-12-01,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-01: Mover 36.0 uds de 206 a 109. (Evita Compra),Ahorro: $2,357.64,Crear STO
55,2025-12-01,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-01: Mover 240.0 uds de 363 a 520. (Evita Compra),Ahorro: $15,852.00,Crear STO
241,2025-12-01,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (37 ítems),La Orden del 2025-12-01 inflada 2.6x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
44,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-01: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
45,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-01: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
47,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-01: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
48,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,242891000,El 2025-12-01: Mover 3.0 uds de 219 a 411. (Evita Compra),Ahorro: $139.83,Crear STO
49,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-01: Mover 9.0 uds de 219 a 206. (Evita Compra),Ahorro: $237.60,Crear STO
50,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-01: Mover 9.0 uds de 219 a 473. (Evita Compra),Ahorro: $237.60,Crear STO
51,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-01: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
52,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-01: Mover 9.0 uds de 219 a 381. (Evita Compra),Ahorro: $237.60,Crear STO
54,2025-12-01,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-01: Mover 9.0 uds de 219 a 520. (Evita Compra),Ahorro: $237.60,Crear STO
61,2025-12-02,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-02: Mover 48.0 uds de 206 a 109. (Evita Compra),Ahorro: $3,143.52,Crear STO
63,2025-12-02,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-02: Mover 192.0 uds de 363 a 520. (Evita Compra),Ahorro: $12,681.60,Crear STO
242,2025-12-02,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (37 ítems),La Orden del 2025-12-02 inflada 4.0x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
56,2025-12-02,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-02: Mover 5 uds de 520 a 219. (Evita Compra),Ahorro: $151.95,Crear STO
57,2025-12-02,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-02: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
58,2025-12-02,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-02: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
59,2025-12-02,🔄 Oportunidad de Transferencia,MEDIA,242891000,El 2025-12-02: Mover 4.0 uds de 219 a 411. (Evita Compra),Ahorro: $186.44,Crear STO
60,2025-12-02,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-02: Mover 10 uds de 219 a 363. (Evita Compra),Ahorro: $264.00,Crear STO
62,2025-12-02,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-02: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
64,2025-12-02,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-02: Mover 10 uds de 219 a 709. (Evita Compra),Ahorro: $264.00,Crear STO
67,2025-12-03,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-03: Mover 48.0 uds de 206 a 411. (Evita Compra),Ahorro: $3,143.52,Crear STO
72,2025-12-03,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-03: Mover 48.0 uds de 206 a 109. (Evita Compra),Ahorro: $3,143.52,Crear STO
73,2025-12-03,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-03: Mover 192.0 uds de 363 a 520. (Evita Compra),Ahorro: $12,681.60,Crear STO
243,2025-12-03,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (39 ítems),La Orden del 2025-12-03 inflada 3.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
65,2025-12-03,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-03: Mover 10 uds de 219 a 103. (Evita Compra),Ahorro: $264.00,Crear STO
66,2025-12-03,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-03: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
68,2025-12-03,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-03: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
69,2025-12-03,🔄 Oportunidad de Transferencia,MEDIA,242891000,El 2025-12-03: Mover 4.0 uds de 219 a 411. (Evita Compra),Ahorro: $186.44,Crear STO
70,2025-12-03,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-03: Mover 10 uds de 219 a 206. (Evita Compra),Ahorro: $264.00,Crear STO
71,2025-12-03,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-03: Mover 10 uds de 219 a 473. (Evita Compra),Ahorro: $264.00,Crear STO
81,2025-12-04,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-04: Mover 192.0 uds de 363 a 520. (Evita Compra),Ahorro: $12,681.60,Crear STO
244,2025-12-04,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (34 ítems),La Orden del 2025-12-04 inflada 4.0x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
74,2025-12-04,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-04: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
75,2025-12-04,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-04: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
76,2025-12-04,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-04: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
77,2025-12-04,🔄 Oportunidad de Transferencia,MEDIA,242891000,El 2025-12-04: Mover 4.0 uds de 219 a 411. (Evita Compra),Ahorro: $186.44,Crear STO
78,2025-12-04,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-04: Mover 10 uds de 219 a 473. (Evita Compra),Ahorro: $264.00,Crear STO
79,2025-12-04,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-04: Mover 10 uds de 219 a 381. (Evita Compra),Ahorro: $264.00,Crear STO
80,2025-12-04,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-04: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
83,2025-12-05,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-05: Mover 36.0 uds de 206 a 411. (Evita Compra),Ahorro: $2,357.64,Crear STO
89,2025-12-05,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-05: Mover 36.0 uds de 206 a 109. (Evita Compra),Ahorro: $2,357.64,Crear STO
91,2025-12-05,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-05: Mover 144.0 uds de 363 a 520. (Evita Compra),Ahorro: $9,511.20,Crear STO
245,2025-12-05,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (41 ítems),La Orden del 2025-12-05 inflada 3.0x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
82,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-05: Mover 9.0 uds de 219 a 411. (Evita Compra),Ahorro: $237.60,Crear STO
84,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-05: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
85,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,242891000,El 2025-12-05: Mover 3.0 uds de 219 a 411. (Evita Compra),Ahorro: $139.83,Crear STO
86,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-05: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
87,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-05: Mover 9.0 uds de 219 a 363. (Evita Compra),Ahorro: $237.60,Crear STO
88,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-05: Mover 5 uds de 520 a 381. (Evita Compra),Ahorro: $151.95,Crear STO
90,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-05: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
92,2025-12-05,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-05: Mover 9.0 uds de 219 a 709. (Evita Compra),Ahorro: $237.60,Crear STO
93,2025-12-06,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-06: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
97,2025-12-06,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-06: Mover 24.0 uds de 206 a 411. (Evita Compra),Ahorro: $1,571.76,Crear STO
102,2025-12-06,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-06: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
104,2025-12-06,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-06: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
246,2025-12-06,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (45 ítems),La Orden del 2025-12-06 inflada 2.0x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
94,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-06: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
95,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-06: Mover 6.0 uds de 219 a 103. (Evita Compra),Ahorro: $158.40,Crear STO
96,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-06: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
98,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-06: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
99,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-06: Mover 6.0 uds de 219 a 206. (Evita Compra),Ahorro: $158.40,Crear STO
100,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-06: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
101,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-06: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
103,2025-12-06,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-06: Mover 6.0 uds de 219 a 520. (Evita Compra),Ahorro: $158.40,Crear STO
106,2025-12-07,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-07: Mover 240.0 uds de 363 a 219. (Evita Compra),Ahorro: $15,852.00,Crear STO
113,2025-12-07,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-07: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
247,2025-12-07,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (43 ítems),La Orden del 2025-12-07 inflada 1.9x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
105,2025-12-07,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-07: Mover 5 uds de 520 a 219. (Evita Compra),Ahorro: $151.95,Crear STO
107,2025-12-07,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-07: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
108,2025-12-07,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-07: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
109,2025-12-07,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-07: Mover 6.0 uds de 219 a 206. (Evita Compra),Ahorro: $158.40,Crear STO
110,2025-12-07,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-07: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
111,2025-12-07,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-07: Mover 6.0 uds de 219 a 381. (Evita Compra),Ahorro: $158.40,Crear STO
112,2025-12-07,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-07: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
114,2025-12-08,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-08: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
116,2025-12-08,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-08: Mover 24.0 uds de 206 a 411. (Evita Compra),Ahorro: $1,571.76,Crear STO
119,2025-12-08,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-08: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
120,2025-12-08,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-08: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
122,2025-12-08,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-08: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
248,2025-12-08,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (43 ítems),La Orden del 2025-12-08 inflada 1.6x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
115,2025-12-08,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-08: Mover 6.0 uds de 219 a 411. (Evita Compra),Ahorro: $158.40,Crear STO
117,2025-12-08,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-08: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
118,2025-12-08,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-08: Mover 6.0 uds de 219 a 363. (Evita Compra),Ahorro: $158.40,Crear STO
121,2025-12-08,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-08: Mover 6.0 uds de 219 a 709. (Evita Compra),Ahorro: $158.40,Crear STO
123,2025-12-09,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-09: Mover 144.0 uds de 363 a 219. (Evita Compra),Ahorro: $9,511.20,Crear STO
129,2025-12-09,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-09: Mover 96.0 uds de 363 a 473. (Evita Compra),Ahorro: $6,340.80,Crear STO
131,2025-12-09,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-09: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
133,2025-12-09,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-09: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
134,2025-12-09,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-09: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
249,2025-12-09,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (45 ítems),La Orden del 2025-12-09 inflada 1.8x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
124,2025-12-09,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-09: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
125,2025-12-09,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-09: Mover 6.0 uds de 219 a 103. (Evita Compra),Ahorro: $158.40,Crear STO
126,2025-12-09,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-09: Mover 9.0 uds de 219 a 411. (Evita Compra),Ahorro: $237.60,Crear STO
127,2025-12-09,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-09: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
128,2025-12-09,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-09: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
130,2025-12-09,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-09: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
132,2025-12-09,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-09: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
135,2025-12-10,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-10: Mover 240.0 uds de 363 a 219. (Evita Compra),Ahorro: $15,852.00,Crear STO
137,2025-12-10,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-10: Mover 24.0 uds de 206 a 411. (Evita Compra),Ahorro: $1,571.76,Crear STO
142,2025-12-10,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-10: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
144,2025-12-10,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-10: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
145,2025-12-10,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-10: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
250,2025-12-10,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (44 ítems),La Orden del 2025-12-10 inflada 1.8x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
136,2025-12-10,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-10: Mover 9.0 uds de 219 a 411. (Evita Compra),Ahorro: $237.60,Crear STO
138,2025-12-10,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-10: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
139,2025-12-10,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-10: Mover 6.0 uds de 219 a 206. (Evita Compra),Ahorro: $158.40,Crear STO
140,2025-12-10,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-10: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
141,2025-12-10,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-10: Mover 6.0 uds de 219 a 381. (Evita Compra),Ahorro: $158.40,Crear STO
143,2025-12-10,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-10: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
146,2025-12-11,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-11: Mover 24.0 uds de 206 a 219. (Evita Compra),Ahorro: $1,571.76,Crear STO
148,2025-12-11,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-11: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
151,2025-12-11,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-11: Mover 96.0 uds de 363 a 473. (Evita Compra),Ahorro: $6,340.80,Crear STO
154,2025-12-11,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-11: Mover 144.0 uds de 363 a 520. (Evita Compra),Ahorro: $9,511.20,Crear STO
156,2025-12-11,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-11: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
251,2025-12-11,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (46 ítems),La Orden del 2025-12-11 inflada 1.6x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
147,2025-12-11,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-11: Mover 5 uds de 520 a 219. (Evita Compra),Ahorro: $151.95,Crear STO
149,2025-12-11,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-11: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
150,2025-12-11,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-11: Mover 6.0 uds de 219 a 411. (Evita Compra),Ahorro: $158.40,Crear STO
152,2025-12-11,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-11: Mover 6.0 uds de 219 a 363. (Evita Compra),Ahorro: $158.40,Crear STO
153,2025-12-11,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-11: Mover 6.0 uds de 219 a 520. (Evita Compra),Ahorro: $158.40,Crear STO
155,2025-12-11,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-11: Mover 6.0 uds de 219 a 709. (Evita Compra),Ahorro: $158.40,Crear STO
157,2025-12-12,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-12: Mover 144.0 uds de 363 a 219. (Evita Compra),Ahorro: $9,511.20,Crear STO
160,2025-12-12,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-12: Mover 24.0 uds de 206 a 411. (Evita Compra),Ahorro: $1,571.76,Crear STO
164,2025-12-12,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-12: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
166,2025-12-12,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-12: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
167,2025-12-12,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-12: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
252,2025-12-12,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (46 ítems),La Orden del 2025-12-12 inflada 1.8x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
158,2025-12-12,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-12: Mover 6.0 uds de 219 a 103. (Evita Compra),Ahorro: $158.40,Crear STO
159,2025-12-12,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-12: Mover 10 uds de 219 a 411. (Evita Compra),Ahorro: $264.00,Crear STO
161,2025-12-12,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-12: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
162,2025-12-12,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-12: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
163,2025-12-12,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-12: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
165,2025-12-12,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-12: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
168,2025-12-13,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-13: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
174,2025-12-13,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-13: Mover 96.0 uds de 363 a 473. (Evita Compra),Ahorro: $6,340.80,Crear STO
178,2025-12-13,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-13: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
179,2025-12-13,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-13: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
180,2025-12-13,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-13: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
253,2025-12-13,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (49 ítems),La Orden del 2025-12-13 inflada 1.6x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
169,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-13: Mover 9.0 uds de 219 a 411. (Evita Compra),Ahorro: $237.60,Crear STO
170,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-13: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
171,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-13: Mover 6.0 uds de 219 a 206. (Evita Compra),Ahorro: $158.40,Crear STO
172,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-13: Mover 5 uds de 520 a 206. (Evita Compra),Ahorro: $151.95,Crear STO
173,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-13: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
175,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-13: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
176,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-13: Mover 5 uds de 520 a 381. (Evita Compra),Ahorro: $151.95,Crear STO
177,2025-12-13,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-13: Mover 6.0 uds de 219 a 381. (Evita Compra),Ahorro: $158.40,Crear STO
181,2025-12-14,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-14: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
184,2025-12-14,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-14: Mover 24.0 uds de 206 a 411. (Evita Compra),Ahorro: $1,571.76,Crear STO
189,2025-12-14,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-14: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
192,2025-12-14,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-14: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
194,2025-12-14,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-14: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
254,2025-12-14,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (47 ítems),La Orden del 2025-12-14 inflada 1.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
182,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-14: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
183,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-14: Mover 6.0 uds de 219 a 411. (Evita Compra),Ahorro: $158.40,Crear STO
185,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-14: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
186,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-14: Mover 6.0 uds de 219 a 206. (Evita Compra),Ahorro: $158.40,Crear STO
187,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-14: Mover 5 uds de 520 a 473. (Evita Compra),Ahorro: $151.95,Crear STO
188,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-14: Mover 6.0 uds de 219 a 363. (Evita Compra),Ahorro: $158.40,Crear STO
190,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-14: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
191,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-14: Mover 6.0 uds de 219 a 520. (Evita Compra),Ahorro: $158.40,Crear STO
193,2025-12-14,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-14: Mover 6.0 uds de 219 a 709. (Evita Compra),Ahorro: $158.40,Crear STO
195,2025-12-15,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-15: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
199,2025-12-15,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-15: Mover 96.0 uds de 363 a 206. (Evita Compra),Ahorro: $6,340.80,Crear STO
202,2025-12-15,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-15: Mover 96.0 uds de 363 a 473. (Evita Compra),Ahorro: $6,340.80,Crear STO
204,2025-12-15,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-15: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
205,2025-12-15,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-15: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
255,2025-12-15,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (46 ítems),La Orden del 2025-12-15 inflada 1.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
196,2025-12-15,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-15: Mover 6.0 uds de 219 a 103. (Evita Compra),Ahorro: $158.40,Crear STO
197,2025-12-15,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-15: Mover 9.0 uds de 219 a 411. (Evita Compra),Ahorro: $237.60,Crear STO
198,2025-12-15,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-15: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
200,2025-12-15,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-15: Mover 5 uds de 520 a 206. (Evita Compra),Ahorro: $151.95,Crear STO
201,2025-12-15,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-15: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
203,2025-12-15,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-15: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
207,2025-12-16,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-16: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
210,2025-12-16,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-16: Mover 24.0 uds de 206 a 411. (Evita Compra),Ahorro: $1,571.76,Crear STO
214,2025-12-16,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-16: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
215,2025-12-16,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-16: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
216,2025-12-16,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-16: Mover 96.0 uds de 363 a 709. (Evita Compra),Ahorro: $6,340.80,Crear STO
256,2025-12-16,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (44 ítems),La Orden del 2025-12-16 inflada 2.0x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
206,2025-12-16,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-16: Mover 5 uds de 520 a 219. (Evita Compra),Ahorro: $151.95,Crear STO
208,2025-12-16,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-16: Mover 5 uds de 520 a 103. (Evita Compra),Ahorro: $151.95,Crear STO
209,2025-12-16,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-16: Mover 6.0 uds de 219 a 411. (Evita Compra),Ahorro: $158.40,Crear STO
211,2025-12-16,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-16: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
212,2025-12-16,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-16: Mover 6.0 uds de 219 a 473. (Evita Compra),Ahorro: $158.40,Crear STO
213,2025-12-16,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-16: Mover 6.0 uds de 219 a 381. (Evita Compra),Ahorro: $158.40,Crear STO
217,2025-12-17,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-17: Mover 24.0 uds de 206 a 219. (Evita Compra),Ahorro: $1,571.76,Crear STO
218,2025-12-17,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-17: Mover 192.0 uds de 363 a 219. (Evita Compra),Ahorro: $12,681.60,Crear STO
222,2025-12-17,🔄 Oportunidad de Transferencia,ALTA,250791000,El 2025-12-17: Mover 33 uds de 206 a 473. (Evita Compra),Ahorro: $2,837.34,Crear STO
223,2025-12-17,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-17: Mover 96.0 uds de 363 a 473. (Evita Compra),Ahorro: $6,340.80,Crear STO
225,2025-12-17,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-17: Mover 96.0 uds de 363 a 109. (Evita Compra),Ahorro: $6,340.80,Crear STO
226,2025-12-17,🔄 Oportunidad de Transferencia,ALTA,120104000,El 2025-12-17: Mover 24.0 uds de 206 a 109. (Evita Compra),Ahorro: $1,571.76,Crear STO
228,2025-12-17,🔄 Oportunidad de Transferencia,ALTA,258317000,El 2025-12-17: Mover 96.0 uds de 363 a 520. (Evita Compra),Ahorro: $6,340.80,Crear STO
257,2025-12-17,⚠️ Alerta de Eficiencia (Top-Up),ALTA,Múltiples (44 ítems),La Orden del 2025-12-17 inflada 1.7x.,Riesgo Severo de Sobre-Stock,Revisar Mínimos (MOV).
219,2025-12-17,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-17: Mover 9.0 uds de 219 a 411. (Evita Compra),Ahorro: $237.60,Crear STO
220,2025-12-17,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-17: Mover 5 uds de 520 a 411. (Evita Compra),Ahorro: $151.95,Crear STO
221,2025-12-17,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-17: Mover 6.0 uds de 219 a 206. (Evita Compra),Ahorro: $158.40,Crear STO
224,2025-12-17,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-17: Mover 6.0 uds de 219 a 363. (Evita Compra),Ahorro: $158.40,Crear STO
227,2025-12-17,🔄 Oportunidad de Transferencia,MEDIA,310842000,El 2025-12-17: Mover 5 uds de 520 a 109. (Evita Compra),Ahorro: $151.95,Crear STO
229,2025-12-17,🔄 Oportunidad de Transferencia,MEDIA,270997001,El 2025-12-17: Mover 6.0 uds de 219 a 709. (Evita Compra),Ahorro: $158.40,Crear STO`;

export function parseAIInsightsCSV(): AIInsight[] {
  const lines = aiInsightsCSVData.split('\n').filter(line => line.trim());
  return lines.map((line) => {
    const parts = line.split(',');
    if (parts.length >= 7) {
      return {
        fechaAccion: parts[1] || '',
        tipo: parts[2] || '',
        prioridad: parts[3] || '',
        sku: parts[4] || '',
        mensaje: parts[5] || '',
        impacto: parts[6] || '',
        accionSugerida: parts[7] || '',
      };
    }
    return null;
  }).filter((item): item is AIInsight => item !== null);
}



