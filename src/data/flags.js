// ============================================================================
//  BAYRAKLAR (v4.4): her cihazda aynı görünen, dosyaya gömülü vektör bayraklar.
//  Emoji bayraklar bazı cihazlarda (Windows, bazı Safari sürümleri) görünmüyordu.
//  Çizim dili 30×20 tuvalde katmanlardır (h/v şeritler, r dikdörtgen, c daire, s yıldız, m hilal, p çokgen, j Union Jack …).
//  Kaynak: The Management 2.0 bayrak seti (aynı geliştirici).
// ============================================================================
const FLAGS={
 AE:'h #00732f #fff #000;r #ff0000 0 0 7.5 20',
 AF:'r #fff 0 0 30 20;r #000 7 7.2 16 1.2;r #000 8.5 9.6 13 1.2;r #000 10 12 10 1',
 AL:'r #e41e20 0 0 30 20;p #000 15,4.5 16.6,6 18.8,4.8 18.2,7.6 20.6,8.2 18,9.8 19.2,12.6 16.4,11.4 15.8,15.5 15,13.6 14.2,15.5 13.6,11.4 10.8,12.6 12,9.8 9.4,8.2 11.8,7.6 11.2,4.8 13.4,6',
 AM:'h #d90012 #0033a0 #f2a800',
 AO:'h #cc092f #000;c #ffcb00 15 10 3.2;c #cc092f 15 10 2.3;s #ffcb00 13.6 8.6 1',
 AR:'h #74acdf #fff #74acdf;c #f6b40e 15 10 1.8',
 AT:'h #ed2939 #fff #ed2939',
 AU:'r #00008b 0 0 30 20;j 0 0 15 10;s #fff 7.5 15 2.4;s #fff 22.5 16.5 1.1;s #fff 18.5 9.3 1.1;s #fff 22.5 3.8 1.1;s #fff 26.3 8.3 1.1;s #fff 24.6 11.4 .6',
 AZ:'h #00b5e2 #ef3340 #509e2f;m #fff #ef3340 14.2 10 2.6 .75 0 2.1;s #fff 17.7 10 1 0',
 BA:'r #002395 0 0 30 20;p #fecb00 8.5,0 23,0 23,20;s #fff 7.3 .8 .9;s #fff 9.3 3.3 .9;s #fff 11.3 5.8 .9;s #fff 13.3 8.3 .9;s #fff 15.3 10.8 .9;s #fff 17.3 13.3 .9;s #fff 19.3 15.8 .9;s #fff 21.3 18.3 .9',
 BD:'r #006a4e 0 0 30 20;c #f42a41 13.5 10 6',
 BE:'v #000 #fae042 #ed2939',
 BF:'h #ef2b2d #009e49;s #fcd116 15 10 3',
 BG:'h #fff #00966e #d62612',
 BH:'r #ce1126 0 0 30 20;r #fff 0 0 7 20;z #fff 7 5',
 BI:'r #ce1126 0 0 30 20;p #1eb53a 0,0 15,10 0,20;p #1eb53a 30,0 15,10 30,20;X #fff 2.6;c #fff 15 10 5;s #ce1126 15 8 1.1;s #ce1126 13.3 11 1.1;s #ce1126 16.7 11 1.1',
 BJ:'r #008751 0 0 12 20;r #fcd116 12 0 18 10;r #e8112d 12 10 18 10',
 BN:'r #f7e017 0 0 30 20;p #fff 0,3 30,13 30,16.5 0,6.5;p #000 0,6.5 30,16.5 30,20 0,10;c #cf1126 15 10 3.2;m #f7e017 #cf1126 15 10.6 2.2 0 -.7 1.9',
 BO:'h #d52b1e #f9e300 #007934',
 BR:'r #009c3b 0 0 30 20;p #ffdf00 15,2.2 27.5,10 15,17.8 2.5,10;c #002776 15 10 4.3;l #fff 10.9 9.1 19 11.2 .7',
 BS:'h #00abc9 #fae042 #00abc9;t #000 13',
 BT:'r #ff4e12 0 0 30 20;p #ffd520 0,0 30,0 0,20;e #fff 15 10 6 1.6;c #fff 10 10 1.4;c #fff 20 10 1.4',
 BW:'h #75aadb*9 #fff #000*4 #fff #75aadb*9',
 BY:'h #ce1720*2 #007c30;r #fff 0 0 2.4 20;r #ce1720 .8 0 .8 20',
 BZ:'h #ce1126 #003f87*8 #ce1126;c #fff 15 10 5.2;o #5d9732 15 10 4.6 .9;c #e3c33c 15 10 1.8',
 CA:'v #d52b1e #fff*2 #d52b1e;p #d52b1e 15,3.6 16.1,5.7 17.5,5 16.9,8.5 19.3,6.7 19.8,7.9 22,7.5 21.3,9.8 22.3,10.4 18.4,13.3 18.8,14.6 15.4,14.2 15.4,17 14.6,17 14.6,14.2 11.2,14.6 11.6,13.3 7.7,10.4 8.7,9.8 8,7.5 10.2,7.9 10.7,6.7 13.1,8.5 12.5,5 13.9,5.7',
 CD:'r #007fff 0 0 30 20;p #f7d618 0,15 24,0 30,0 30,5 6,20 0,20;p #ce1021 0,17.2 27.4,0 30,0 30,2.8 2.6,20 0,20;s #f7d618 5.2 5 3',
 CF:'h #003082 #fff #289728 #ffce00;r #d21034 12.5 0 5 20;s #ffce00 4.5 2.5 1.6',
 CG:'r #dc241f 0 0 30 20;p #009543 0,0 20,0 0,20;p #fbde4a 20,0 30,0 10,20 0,20',
 CH:'r #da291c 0 0 30 20;r #fff 12.7 4.5 4.6 11;r #fff 9.5 7.7 11 4.6',
 CI:'v #f77f00 #fff #009e60',
 CL:'h #fff #d52b1e;r #0039a6 0 0 10 10;s #fff 5 5 2.6',
 CM:'v #007a5e #ce1126 #fcd116;s #fcd116 15 10 2.6',
 CN:'r #ee1c25 0 0 30 20;s #ffde00 5 5 3;s #ffde00 10 2 1 20;s #ffde00 12 4 1 45;s #ffde00 12 7 1 0;s #ffde00 10 9 1 20',
 CO:'h #fcd116*2 #003893 #ce1126',
 CR:'h #002b7f #fff #ce1126*2 #fff #002b7f',
 CU:'h #002a8f #fff #002a8f #fff #002a8f;t #cf142b 13;s #fff 4.6 10 2.3',
 CY:'r #fff 0 0 30 20;p #d57800 8.5,9.5 12,7.6 16,7.2 21.5,5.8 19.5,8.6 16.5,10.2 12.5,11.2;l #4e5b31 11 14 14.5 13 .7;l #4e5b31 19 14 15.5 13 .7',
 CZ:'h #fff #d7141a;t #11457e 15',
 DE:'h #000 #dd0000 #ffce00',
 DJ:'h #6ab2e7 #12ad2b;t #fff 13;s #d7141a 4.6 10 1.9',
 DK:'r #c8102e 0 0 30 20;n #fff 11 2.6',
 DO:'r #fff 0 0 30 20;r #002d62 0 0 13.4 8.4;r #ce1126 16.6 0 13.4 8.4;r #ce1126 0 11.6 13.4 8.4;r #002d62 16.6 11.6 13.4 8.4;c #1a7d3a 15 10 1',
 DZ:'v #006233 #fff;m #d21034 #fff 15.8 10 5 1.3 0 4.1;s #d21034 17.6 10 1.9 -90',
 EC:'h #ffdd00*2 #034ea2 #ed1c24;e #6c4a2a 15 9.6 1.9 2.4;c #ffdd00 15 8.6 .8',
 EE:'h #0072ce #000 #fff',
 EG:'h #ce1126 #fff #000;e #c09300 15 10 1.2 1.8',
 ER:'h #12ad2b #4189dd;p #ea0437 0,0 30,10 0,20;o #ffc726 7.5 10 3 .9;l #ffc726 7.5 7.5 7.5 12.5 .6',
 ES:'h #aa151b #f1bf00*2 #aa151b;r #aa151b 7 7.4 3.2 4.2;r #f1bf00 7.6 8 2 3',
 ET:'h #078930 #fcdd09 #da121a;c #0f47af 15 10 4.2;k #fcdd09 15 10 2.8 .55',
 FI:'r #fff 0 0 30 20;n #002f6c 10.8 3.6',
 FJ:'r #68bfe5 0 0 30 20;j 0 0 15 10;r #fff 19 5.5 7 9;r #ce1126 19 5.5 7 2.6;l #ce1126 22.5 5.5 22.5 14.5 .7',
 FM:'r #75b2dd 0 0 30 20;s #fff 15 5 1.6;s #fff 10 10 1.6 -90;s #fff 20 10 1.6 90;s #fff 15 15 1.6 180',
 FR:'v #0055a4 #fff #ef4135',
 GA:'h #009e60 #fcd116 #3a75c4',
 GB:'j 0 0 30 20',
 GD:'r #ce1126 0 0 30 20;r #007a5e 2 2 26 16;p #fcd116 2,2 28,2 15,10;p #fcd116 2,18 28,18 15,10;c #ce1126 15 10 2.2;s #fcd116 15 10 1.4',
 GE:'r #fff 0 0 30 20;+ #ff0000 3;q #ff0000 7.2 4.6 3.6 1.1;q #ff0000 22.8 4.6 3.6 1.1;q #ff0000 7.2 15.4 3.6 1.1;q #ff0000 22.8 15.4 3.6 1.1',
 GH:'h #ce1126 #fcd116 #006b3f;s #000 15 10 2.8',
 GM:'h #ce1126*6 #fff #0c1c8c*4 #fff #3a7728*6',
 GN:'v #ce1126 #fcd116 #009460',
 GQ:'h #3e9a00 #fff #e32118;t #0073ce 8;e #ccc 15 10 1.4 1.8',
 GR:'h #0d5eaf #fff #0d5eaf #fff #0d5eaf #fff #0d5eaf #fff #0d5eaf;r #0d5eaf 0 0 11.1 11.1;r #fff 4.44 0 2.22 11.1;r #fff 0 4.44 11.1 2.22',
 GT:'v #4997d0 #fff #4997d0;o #6c9a2c 15 10 2.2 .8;c #4997d0 15 9.6 .7',
 GW:'r #ce1126 0 0 10 20;r #fcd116 10 0 20 10;r #009e49 10 10 20 10;s #000 5 10 2.6',
 GY:'r #009e49 0 0 30 20;p #fff 0,0 30,10 0,20;p #fcd116 0,.9 28,10 0,19.1;p #000 0,0 15,10 0,20;p #ce1126 0,1.4 13,10 0,18.6',
 HN:'h #0073cf #fff #0073cf;s #0073cf 15 10 .9;s #0073cf 11.5 8.5 .9;s #0073cf 18.5 8.5 .9;s #0073cf 11.5 11.5 .9;s #0073cf 18.5 11.5 .9',
 HR:'h #ff0000 #fff #171796;r #fff 12.3 5.6 5.4 6.6;r #ff0000 12.3 5.6 1.8 1.65;r #ff0000 15.9 5.6 1.8 1.65;r #ff0000 14.1 7.25 1.8 1.65;r #ff0000 12.3 8.9 1.8 1.65;r #ff0000 15.9 8.9 1.8 1.65;r #ff0000 14.1 10.55 1.8 1.65',
 HT:'h #00209f #d21034;r #fff 11 7 8 6;e #00a651 15 10.6 2 1.4',
 HU:'h #cd2a3e #fff #436f4d',
 ID:'h #ce1126 #fff',
 IE:'v #169b62 #fff #ff883e',
 IL:'r #fff 0 0 30 20;r #0038b8 0 2.4 30 2.6;r #0038b8 0 15 30 2.6;w #0038b8 15 10 3.4 .7',
 IN:'h #ff9933 #fff #138808;o #000080 15 10 2.1 .45;c #000080 15 10 .5',
 IQ:'h #ce1126 #fff #000;r #007a3d 10.5 9.2 9 1.2;r #007a3d 12 8 1 2.4;r #007a3d 17 8 1 2.4',
 IR:'h #239f40 #fff #da0000;o #da0000 15 10 1.6 .5;l #da0000 15 8 15 12 .6',
 IS:'r #02529c 0 0 30 20;n #fff 10.8 4.4;n #dc1e35 10.8 2.2',
 IT:'v #009246 #fff #ce2b37',
 JM:'r #009b3a 0 0 30 20;p #000 0,0 14,10 0,20;p #000 30,0 16,10 30,20;X #fed100 2.8',
 JO:'h #000 #fff #007a3d;t #ce1126 14;s #fff 5 10 1.5',
 JP:'r #fff 0 0 30 20;c #bc002d 15 10 6',
 KE:'h #000*6 #fff #bb0000*6 #fff #006600*6;l #fff 12.4 3.6 17.6 16.4 .45;l #fff 17.6 3.6 12.4 16.4 .45;e #000 15 10 2.8 6.2;e #bb0000 15 10 1.9 5.4;e #000 15 10 .5 1.2',
 KG:'r #e8112d 0 0 30 20;c #ffef00 15 10 5.2;c #e8112d 15 10 3.6;o #ffef00 15 10 2.6 .6;l #ffef00 12.6 10 17.4 10 .5',
 KH:'h #032ea1 #e00025*2 #032ea1;p #fff 9.8,13.2 20.2,13.2 20.2,11.6 19,11.6 19,9.2 17.6,9.2 17.2,7.6 16,7.6 15,5.4 14,7.6 12.8,7.6 12.4,9.2 11,9.2 11,11.6 9.8,11.6',
 KN:'r #009e49 0 0 30 20;p #ce1126 30,0 30,20 0,20;p #fcd116 0,14.5 22,0 30,0 30,5.5 8,20 0,20;p #000 0,17.2 25.8,0 30,0 30,2.8 4.2,20 0,20;s #fff 11 11.5 1.3 30;s #fff 19 6.5 1.3 30',
 KP:'h #024fa2*3 #fff #ed1c27*12 #fff #024fa2*3;c #fff 10.5 10 3.6;s #ed1c27 10.5 10 3.4',
 KR:'r #fff 0 0 30 20;u #cd2e3a 15 10 4.6;d #0047a0 15 10 4.6;c #cd2e3a 12.7 10 2.3;c #0047a0 17.3 10 2.3;l #000 5.4 5.3 8.2 2.6 2;l #000 21.8 2.6 24.6 5.3 2;l #000 5.4 14.7 8.2 17.4 2;l #000 21.8 17.4 24.6 14.7 2',
 KW:'h #007a3d #fff #ce1126;p #000 0,0 8,6.67 8,13.33 0,20',
 KZ:'r #00afca 0 0 30 20;c #fec50c 15 8.6 3.4;e #fec50c 15 14 4.4 1;r #fec50c 1.6 0 1.1 20',
 LA:'h #ce1126 #002868*2 #ce1126;c #fff 15 10 4',
 LB:'h #ed1c24 #fff*2 #ed1c24;p #00a651 15,5 19.8,13.2 15.8,12 15.8,14 14.2,14 14.2,12 10.2,13.2',
 LC:'r #65cfff 0 0 30 20;p #fff 15,2.5 21.5,17.5 8.5,17.5;p #000 15,5 19.8,17.5 10.2,17.5;p #fcd116 15,10.5 21.5,17.5 8.5,17.5',
 LK:'r #ffbe29 0 0 30 20;r #00534e 1 1 4.6 18;r #eb7400 5.6 1 4.6 18;r #8d153a 11.4 1 17.6 18;e #ffbe29 20.2 10 4.4 4;c #8d153a 20.2 10 1.4',
 LR:'h #bf0a30 #fff #bf0a30 #fff #bf0a30 #fff #bf0a30 #fff #bf0a30 #fff #bf0a30;r #002868 0 0 9.1 9.1;s #fff 4.55 4.55 2.7',
 LS:'h #00209f #fff*2 #009543;p #000 15,6.2 19.2,12 10.8,12;r #000 13.6 5.2 2.8 1',
 LT:'h #fdb913 #006a44 #c1272d',
 LU:'h #ed2939 #fff #00a1de',
 LV:'h #9e3039*2 #fff #9e3039*2',
 LY:'h #e70013 #000*2 #239e46;m #fff #000 14.4 10 3 1 0 2.4;s #fff 17.3 10 1.2 -90',
 MA:'r #c1272d 0 0 30 20;k #006233 15 10.4 4.6 .8',
 MD:'v #003da5 #ffd200 #cc092f;e #b07e55 15 9.6 2 3.2;r #cc092f 14 9.6 2 2.2',
 ME:'r #d3ae3b 0 0 30 20;r #c40308 1 1 28 18;e #d3ae3b 15 10 3.4 4;e #c40308 15 11 1.4 1.8',
 MG:'r #fff 0 0 10 20;r #fc3d32 10 0 20 10;r #007e3a 10 10 20 10',
 MH:'r #003893 0 0 30 20;p #dd7500 0,20 30,1 30,4;p #fff 0,20 30,4 30,7;s #fff 7 6 3.2',
 MK:'r #d20000 0 0 30 20;l #ffe600 15 10 0 0 2.4;l #ffe600 15 10 30 0 2.4;l #ffe600 15 10 0 20 2.4;l #ffe600 15 10 30 20 2.4;l #ffe600 15 10 15 0 2.4;l #ffe600 15 10 15 20 2.4;l #ffe600 15 10 0 10 2.4;l #ffe600 15 10 30 10 2.4;c #d20000 15 10 3.6;c #ffe600 15 10 2.9',
 ML:'v #14b53a #fcd116 #ce1126',
 MM:'h #fecb00 #34b233 #ea2839;s #fff 15 10.6 6',
 MN:'v #c4272f #015197 #c4272f;c #f9cf02 5 6 1;r #f9cf02 3.6 8 2.8 .8;r #f9cf02 3.6 9.4 .8 6;r #f9cf02 5.6 9.4 .8 6;c #f9cf02 5 12.4 1',
 MR:'r #00622c 0 0 30 20;r #d01c1f 0 0 30 3;r #d01c1f 0 17 30 3;m #ffc400 #00622c 15 9.4 5 0 -1.6 4.6;s #ffc400 15 8 1.6',
 MU:'h #ea2839 #1a206d #ffd500 #00a551',
 MW:'h #000 #ce1126 #339e35;u #ce1126 15 6.7 3.8',
 MX:'v #006847 #fff #ce1126;e #8c5a2b 15 9.8 1.6 2;l #006847 13 11.8 17 11.8 .7',
 MY:'h #cc0001 #fff #cc0001 #fff #cc0001 #fff #cc0001 #fff #cc0001 #fff #cc0001 #fff #cc0001 #fff;r #010066 0 0 15 11.4;m #fc0 #010066 5.8 5.7 3.9 1.1 0 3.2;s #fc0 10.4 5.7 2.4',
 MZ:'h #009a44*6 #fff #000*6 #fff #fce100*6;t #d21034 13;s #fce100 4.4 10 2.5',
 NA:'r #003580 0 0 30 20;p #009543 30,0 30,20 0,20;p #fff 0,15.5 23.3,0 30,0 30,4.5 6.7,20 0,20;p #d21034 0,17.6 26.4,0 30,0 30,2.4 3.6,20 0,20;c #ffce00 5.6 5 2.4',
 NE:'h #e05206 #fff #0db02b;c #e05206 15 10 2.2',
 NG:'v #008751 #fff #008751',
 NI:'h #0067c6 #fff #0067c6;p #c8a31b 15,8.4 16.8,11.4 13.2,11.4',
 NL:'h #ae1c28 #fff #21468b',
 NO:'r #ba0c2f 0 0 30 20;n #fff 10.8 5;n #00205b 10.8 2.5',
 NP:'p #003893 5,.5 25.5,10.8 11,10.8 25.5,19.5 5,19.5;p #dc143c 6,2.4 22,10 8.5,10 22,18.6 6,18.6;c #fff 10.4 8 1.6;c #fff 10.4 14.6 2',
 NZ:'r #00247d 0 0 30 20;j 0 0 15 10;s #fff 22.1 4 1.35;s #cc142b 22.1 4 .95;s #fff 25.2 8.6 1.35;s #cc142b 25.2 8.6 .95;s #fff 19.2 9.2 1.2;s #cc142b 19.2 9.2 .85;s #fff 22.1 15.6 1.5;s #cc142b 22.1 15.6 1.1',
 OM:'h #fff #db161b #008000;r #db161b 0 0 8 20;l #fff 2.6 2.4 5.4 5.4 .8;l #fff 5.4 2.4 2.6 5.4 .8',
 PA:'r #fff 0 0 30 20;r #d21034 15 0 15 10;r #005293 0 10 15 10;s #005293 7.5 5 2.4;s #d21034 22.5 15 2.4',
 PE:'v #d91023 #fff #d91023',
 PG:'r #000 0 0 30 20;p #ce1126 0,0 30,0 30,20;c #fcd116 21.5 6 2.2;l #fcd116 19 7.5 24.5 4 .8;s #fff 6 9.5 .9;s #fff 9 12.5 1;s #fff 4.6 13 .8;s #fff 7.5 16.5 1',
 PH:'h #0038a8 #ce1126;t #fff 17.3;c #fcd116 5.8 10 2.2;s #fcd116 1.8 3.1 .8;s #fcd116 1.8 16.9 .8;s #fcd116 13.6 10 .8 90',
 PK:'r #01411c 0 0 30 20;r #fff 0 0 7.5 20;m #fff #01411c 18.8 10 5.4 1.6 -1.3 4.4;s #fff 21.6 7 1.7 30',
 PL:'h #fff #dc143c',
 PS:'h #000 #fff #007a3d;t #ce1126 13',
 PT:'r #da291c 0 0 30 20;r #046a38 0 0 12 20;o #ffe900 12 10 3.6 1;r #fff 10.4 8 3.2 4;r #da291c 10.8 8.4 2.4 3.2',
 PY:'h #d52b1e #fff #0038a8;o #fcd116 15 10 1.6 .4;c #0038a8 15 10 .5',
 QA:'r #8a1538 0 0 30 20;r #fff 0 0 9 20;z #fff 9 9',
 RO:'v #002b7f #fcd116 #ce1126',
 RS:'h #c6363c #0c4076 #fff;e #fff 10 9.6 2.8 3.4;e #c6363c 10 9.6 2.2 2.8;q #fff 10 9.6 3.4 .7',
 RU:'h #fff #0039a6 #d52b1e',
 RW:'h #00a1de*2 #fad201 #20603d;c #e5be01 25 5 2;c #00a1de 25 5 1.4;c #e5be01 25 5 1.1',
 SA:'r #006c35 0 0 30 20;r #fff 8 6.6 14 1;r #fff 9.5 8.2 11 1;r #fff 8 9.8 14 .9;l #fff 9 12.6 21 12.6 .8;l #fff 9 12.6 9.6 12 .6',
 SB:'r #0051ba 0 0 30 20;p #215b33 0,20 30,0 30,20;p #fcd116 0,18.4 27.6,0 30,0 30,1.6 2.4,20 0,20;s #fff 3 3 .9;s #fff 8 3 .9;s #fff 5.5 5 .9;s #fff 3 7 .9;s #fff 8 7 .9',
 SC:'p #003f87 0,20 0,0 10,0;p #fcd856 0,20 10,0 20,0;p #d62828 0,20 20,0 30,0 30,6.67;p #fff 0,20 30,6.67 30,13.33;p #007a3d 0,20 30,13.33 30,20',
 SD:'h #d21034 #fff #000;t #007229 12',
 SE:'r #006aa7 0 0 30 20;n #fecc02 11 3.2',
 SG:'h #ef3340 #fff;m #fff #ef3340 6.2 5 3.2 1.3 0 2.8;s #fff 10 3 .7;s #fff 8.6 4.2 .7;s #fff 11.4 4.2 .7;s #fff 9 6 .7;s #fff 11 6 .7',
 SI:'h #fff #0000ff #ff0000;p #0000ff 7,3.6 12,3.6 12,8.6 9.5,10.4 7,8.6;p #fff 7.6,8.2 9.5,5.6 11.4,8.2 9.5,9.6;p #ff0000 7,3.6 12,3.6 12,3.9 7,3.9',
 SK:'h #fff #0b4ea2 #ee1c25;p #fff 6.6,4.6 13.8,4.6 13.8,10.8 10.2,13.6 6.6,10.8;p #ee1c25 7.2,5.2 13.2,5.2 13.2,10.6 10.2,13 7.2,10.6;r #fff 9.8 6 .8 5.6;r #fff 8.6 7.3 3.2 .7;r #fff 9 8.8 2.4 .7;e #0b4ea2 10.2 11.8 2.6 1.1',
 SL:'h #1eb53a #fff #0072c6',
 SM:'h #fff #5eb6e4;e #f1bf31 15 10 1.6 2',
 SN:'v #00853f #fdef42 #e31b23;s #00853f 15 10 2.5',
 SO:'r #4189dd 0 0 30 20;s #fff 15 10 4',
 SR:'h #377e3f*2 #fff #b40a2d*4 #fff #377e3f*2;s #ecc81d 15 10 3',
 SS:'h #000*6 #fff #da121a*6 #fff #078930*6;t #0f47af 13;s #fcdd09 4.4 10 2.3',
 ST:'h #12ad2b #ffce00*2 #12ad2b;t #d21034 8;s #000 13 10 1.7;s #000 20.5 10 1.7',
 SV:'h #0047ab #fff #0047ab;o #ffcc00 15 10 1.6 .4;p #1f8f3a 14,10.6 16,10.6 15,9.2',
 SY:'h #007a3d #fff #000;s #ce1126 9.5 10 1.6;s #ce1126 15 10 1.6;s #ce1126 20.5 10 1.6',
 SZ:'h #3e5eb9*3 #ffd900 #b10c0c*8 #ffd900 #3e5eb9*3;e #fff 15 10 6.2 2.6;p #000 15,7.4 21.2,10 15,12.6;l #000 9 10 21 10 .3',
 TD:'v #002664 #fecb00 #c60c30',
 TG:'h #006a4e #ffce00 #006a4e #ffce00 #006a4e;r #d21034 0 0 12 12;s #fff 6 6 3.4',
 TH:'h #a51931 #f4f5f8 #2d2a4a*2 #f4f5f8 #a51931',
 TJ:'h #cc0000*2 #fff*3 #006600*2;p #f8c300 13.4,10.4 16.6,10.4 16.2,9 15,9.6 13.8,9;a #f8c300 15 10.4 3.6 7 -60 60 .55',
 TL:'r #dc241f 0 0 30 20;p #ffc726 0,0 15,10 0,20;p #000 0,0 10,10 0,20;s #fff 3.6 10 2 -25',
 TM:'r #00843d 0 0 30 20;r #d22630 3.6 0 5 20;e #c99a50 6.1 4.4 1.6 1.4;e #c99a50 6.1 10 1.6 1.4;e #c99a50 6.1 15.6 1.6 1.4;m #fff #00843d 13.6 5.6 3 1.1 0 2.6;s #fff 16.4 3.4 .55;s #fff 17.4 5 .55;s #fff 16.4 6.6 .55',
 TN:'r #e70013 0 0 30 20;c #fff 15 10 5;m #e70013 #fff 15.4 10 3.8 1.1 0 3.1;s #e70013 16.6 10 1.7 -90',
 TO:'r #c10000 0 0 30 20;r #fff 0 0 12 10;r #c10000 4.9 1.6 2.2 6.8;r #c10000 2.6 3.9 6.8 2.2',
 TR:'r #e30a17 0 0 30 20;m #fff #e30a17 11.25 10 5 1.25 0 4;s #fff 16.5 10 2.5 -90',
 TT:'r #ce1126 0 0 30 20;l #fff 0 0 30 20 7.4;l #000 0 0 30 20 5.2',
 TW:'r #fe0000 0 0 30 20;r #000095 0 0 15 10;s #fff 7.5 5 3.4;s #fff 7.5 5 3.4 36;c #000095 7.5 5 2;c #fff 7.5 5 1.65',
 TZ:'r #1eb53a 0 0 30 20;p #00a3dd 30,0 30,20 0,20;l #fcd116 0 20 30 0 7.2;l #000 0 20 30 0 5',
 UA:'h #0057b7 #ffd700',
 UG:'h #000 #fcdc04 #d90000 #000 #fcdc04 #d90000;c #fff 15 10 3.4;e #888 15 10 1.2 2',
 US:'h #b22234 #fff #b22234 #fff #b22234 #fff #b22234 #fff #b22234 #fff #b22234 #fff #b22234;r #3c3b6e 0 0 12 10.77;g #fff 1 1 10 8.8 6 5 .36',
 UY:'h #fff #0038a8 #fff #0038a8 #fff #0038a8 #fff #0038a8 #fff;r #fff 0 0 11.1 11.1;c #fcd116 5.55 5.55 2.6;o #fcd116 5.55 5.55 3.6 .5',
 UZ:'h #0099b5*10 #ce1126 #fff*10 #ce1126 #1eb53a*10;m #fff #0099b5 4.6 3.4 2.4 .9 0 2;g #fff 8 1.5 5 4.5 4 3 .32',
 VA:'v #ffe000 #fff;e #c9a227 22.5 10 2 2.4;l #888 20.5 8 24.5 12 .6',
 VC:'v #002674 #fcd116*2 #009e60;p #009e60 11.6,10 13.2,7 14.8,10 13.2,13;p #009e60 15.2,10 16.8,7 18.4,10 16.8,13;p #009e60 13.4,13.4 15,10.4 16.6,13.4 15,16.4',
 VE:'h #ffcc00 #00247d #cf142b;a #fff 15 12.6 4.6 8 -70 70 .6',
 VN:'r #da251d 0 0 30 20;s #ffff00 15 10 6',
 VU:'h #d21034 #009543;p #fdce12 0,0 14,8.2 30,8.2 30,11.8 14,11.8 0,20;p #000 0,1.9 12.6,9 30,9 30,11 12.6,11 0,18.1;p #000 0,1.9 11.8,10 0,18.1;o #fdce12 4.4 10 2 .5',
 WS:'r #ce1126 0 0 30 20;r #002b7f 0 0 15 10;s #fff 7.5 2.4 1;s #fff 4.5 5 1;s #fff 10.4 4.6 1;s #fff 8.6 6.8 .7;s #fff 7.5 8.4 1',
 XK:'r #244aa5 0 0 30 20;p #d0a650 11,7 14,6 17.6,6.4 20,8.6 18.8,12 16.4,13.6 13.2,13 11.2,10.6;a #fff 15 10.6 6.6 6 -50 50 .6',
 YE:'h #ce1126 #fff #000',
 ZA:'h #de3831 #002395;p #fff 0,0 4.4,0 15.6,6.8 30,6.8 30,13.2 15.6,13.2 4.4,20 0,20;p #007a4d 0,0 2.6,0 14.8,8 30,8 30,12 14.8,12 2.6,20 0,20;p #ffb612 0,3.2 10.4,10 0,16.8;p #000 0,4.8 7.9,10 0,15.2',
 ZM:'r #198a00 0 0 30 20;r #de2010 19 7 3.7 13;r #000 22.7 7 3.7 13;r #ef7d00 26.3 7 3.7 13;e #ef7d00 25 3.8 2 1.1',
 ZW:'h #006400 #ffd200 #d40000 #000 #d40000 #ffd200 #006400;p #000 0,0 11.6,10 0,20;p #fff 0,.8 10.6,10 0,19.2;s #d40000 3.8 10 2.3',
 EU:'r #003399 0 0 30 20;a #ffcc00 15 10 6 12 0 360 .75',
};
// bayrağı olmayan bağımlı bölgeler egemen ülkenin bayrağıyla gösterilir
const FLAG_ALIAS={AI:'GB',BM:'GB',FK:'GB',GG:'GB',IM:'GB',JE:'GB',KY:'GB',MS:'GB',SH:'GB',TC:'GB',VG:'GB',AS:'US',GU:'US',MP:'US',PR:'US',VI:'US',FO:'DK',GL:'DK',NC:'FR'};
const FLAG_BG={NP:'#dc143c'};
function starPts(cx,cy,R,rot){const r=R*0.382,o=[];for(let i=0;i<10;i++){const a=(rot||0)*Math.PI/180-Math.PI/2+i*Math.PI/5,q=i%2?r:R;o.push((cx+q*Math.cos(a)).toFixed(2)+','+(cy+q*Math.sin(a)).toFixed(2));}return o.join(' ');}
// Hilal: dış daireden kaydırılmış iç dairenin çıkarılmasıyla oluşan bölge (çokgenle örneklenir)
function crescentPts(cx,cy,R,ox,oy,r){const d=Math.hypot(ox,oy)||1e-6;const phi=Math.atan2(-oy,-ox);   // iç merkezden dış merkeze yön
  const a=(R*R-r*r+d*d)/(2*d),h1=Math.acos(Math.max(-1,Math.min(1,a/R)));const h2=Math.acos(Math.max(-1,Math.min(1,(a-d)/r)));
  const H1=Math.PI-h1,H2=Math.PI-h2;const pts=[],n=28;
  for(let i=0;i<=n;i++){const t=phi-H1+2*H1*i/n;pts.push([cx+R*Math.cos(t),cy+R*Math.sin(t)]);}
  for(let i=0;i<=n;i++){const t=phi+H2-2*H2*i/n;pts.push([cx+ox+r*Math.cos(t),cy+oy+r*Math.sin(t)]);}
  return pts.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(' ');}
function ujSVG(x,y,w,h){return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 60 30" preserveAspectRatio="none"><rect width="60" height="30" fill="#012169"/><path d="M0,0 60,30M60,0 0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 60,30M60,0 0,30" stroke="#c8102e" stroke-width="2"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#c8102e" stroke-width="6"/></svg>`;}
function flagBody(spec){let o='';
  for(const L of spec.split(';')){const a=L.trim().split(/\s+/);const k=a[0],f=a[1],N=i=>+a[i];
    if(k==='h'||k==='v'){const st=a.slice(1).map(x=>{const [c,w]=x.split('*');return [c,+(w||1)];});const tot=st.reduce((s,x)=>s+x[1],0);let p=0;
      for(const [c,w] of st){const s=w/tot;o+=k==='h'?`<rect x="0" y="${(p*20).toFixed(3)}" width="30" height="${(s*20+.02).toFixed(3)}" fill="${c}"/>`:`<rect x="${(p*30).toFixed(3)}" y="0" width="${(s*30+.02).toFixed(3)}" height="20" fill="${c}"/>`;p+=s;}}
    else if(k==='r')o+=`<rect x="${a[2]}" y="${a[3]}" width="${a[4]}" height="${a[5]}" fill="${f}"/>`;
    else if(k==='c')o+=`<circle cx="${a[2]}" cy="${a[3]}" r="${a[4]}" fill="${f}"/>`;
    else if(k==='e')o+=`<ellipse cx="${a[2]}" cy="${a[3]}" rx="${a[4]}" ry="${a[5]}" fill="${f}"/>`;
    else if(k==='s')o+=`<polygon points="${starPts(N(2),N(3),N(4),N(5)||0)}" fill="${f}"/>`;
    else if(k==='k')o+=`<polygon points="${(()=>{const p=[];for(let i=0;i<5;i++){const an=-Math.PI/2+i*4*Math.PI/5;p.push((N(2)+N(4)*Math.cos(an)).toFixed(2)+','+(N(3)+N(4)*Math.sin(an)).toFixed(2));}return p.join(' ');})()}" fill="none" stroke="${f}" stroke-width="${a[5]}" stroke-linejoin="round"/>`;
    else if(k==='w'){const R=N(4),cx=N(2),cy=N(3);const tri=s=>[0,1,2].map(i=>{const an=s*Math.PI/2+i*2*Math.PI/3;return (cx+R*Math.cos(an)).toFixed(2)+','+(cy+R*Math.sin(an)).toFixed(2);}).join(' ');o+=`<polygon points="${tri(-1)}" fill="none" stroke="${f}" stroke-width="${a[5]}"/><polygon points="${tri(1)}" fill="none" stroke="${f}" stroke-width="${a[5]}"/>`;}
    else if(k==='m')o+=`<polygon points="${crescentPts(N(3),N(4),N(5),N(6),N(7),a[8]!==undefined?N(8):N(5)*0.8)}" fill="${f}"/>`;
    else if(k==='p')o+=`<polygon points="${a.slice(2).join(' ')}" fill="${f}"/>`;
    else if(k==='l')o+=`<line x1="${a[2]}" y1="${a[3]}" x2="${a[4]}" y2="${a[5]}" stroke="${f}" stroke-width="${a[6]}"/>`;
    else if(k==='t')o+=`<polygon points="0,0 ${a[2]},10 0,20" fill="${f}"/>`;
    else if(k==='n'){const x=N(2),w=N(3);o+=`<rect x="${x-w/2}" y="0" width="${w}" height="20" fill="${f}"/><rect x="0" y="${10-w/2}" width="30" height="${w}" fill="${f}"/>`;}
    else if(k==='+'){const w=N(2);o+=`<rect x="${15-w/2}" y="0" width="${w}" height="20" fill="${f}"/><rect x="0" y="${10-w/2}" width="30" height="${w}" fill="${f}"/>`;}
    else if(k==='X')o+=`<path d="M0,0 30,20M30,0 0,20" stroke="${f}" stroke-width="${a[2]}"/>`;
    else if(k==='q'){const x=N(2),y=N(3),L_=N(4),w=N(5);o+=`<rect x="${x-w/2}" y="${y-L_/2}" width="${w}" height="${L_}" fill="${f}"/><rect x="${x-L_/2}" y="${y-w/2}" width="${L_}" height="${w}" fill="${f}"/>`;}
    else if(k==='o')o+=`<circle cx="${a[2]}" cy="${a[3]}" r="${a[4]}" fill="none" stroke="${f}" stroke-width="${a[5]}"/>`;
    else if(k==='u'||k==='d'){const x=N(2),y=N(3),r=N(4);o+=`<path d="M${x-r},${y} A${r},${r} 0 0 ${k==='u'?1:0} ${x+r},${y}Z" fill="${f}"/>`;}
    else if(k==='j')o+=ujSVG(a[1],a[2],a[3],a[4]);
    else if(k==='z'){const x=N(2),n=N(3);const s=20/n;let p=`${x},0`;for(let i=0;i<n;i++)p+=` ${x+2.2},${(i*s+s/2).toFixed(2)} ${x},${((i+1)*s).toFixed(2)}`;o+=`<polygon points="0,0 ${p} 0,20" fill="${f}"/>`;}
    else if(k==='a'){const cx=N(2),cy=N(3),R=N(4),n=N(5),a0=N(6),a1=N(7),r=N(8);const full=Math.abs(a1-a0)>=360;for(let i=0;i<n;i++){const t=(a0+(a1-a0)*(full?i/n:(n>1?i/(n-1):0)))*Math.PI/180;o+=`<polygon points="${starPts(cx+R*Math.sin(t),cy-R*Math.cos(t),r,0)}" fill="${f}"/>`;}}
    else if(k==='g'){const x0=N(2),y0=N(3),w=N(4),h=N(5),cols=N(6),rows=N(7),r=N(8);const sx=w/(cols-1),sy=h/(rows*2-2);for(let j=0;j<rows*2-1;j++){const off=j%2;for(let i=0;i<cols-off;i++)o+=`<circle cx="${(x0+sx*i+(off?sx/2:0)).toFixed(2)}" cy="${(y0+sy*j).toFixed(2)}" r="${r}" fill="${f}"/>`;}}
  }
  return o;}
const flagKey=iso=>FLAGS[iso]?iso:FLAG_ALIAS[iso]&&FLAGS[FLAG_ALIAS[iso]]?FLAG_ALIAS[iso]:null;
// Bayraklar sayfaya bir kez "symbol" olarak eklenir; her kullanım yalnızca bir başvurudur
const FLAG_DONE=new Set();
function flagSprite(){let s=document.getElementById('flagSprite');if(!s){s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='flagSprite';s.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');s.setAttribute('aria-hidden','true');document.body.prepend(s);}return s;}
function flagSym(iso){const k=flagKey(iso);if(!k)return null;if(!FLAG_DONE.has(k)&&typeof document!=='undefined'&&document.getElementById){FLAG_DONE.add(k);const s=flagSprite();
  s.insertAdjacentHTML('beforeend',`<symbol id="fl-${k}" viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">${FLAG_BG[k]?`<rect width="30" height="20" fill="${FLAG_BG[k]}"/>`:''}${flagBody(FLAGS[k])}</symbol><symbol id="flu-${k}" viewBox="0 0 30 20">${flagBody(FLAGS[k])}</symbol>`);}
  return k;}
// Arayüz bayrağı: yükseklik sz*0.72 piksel, 3:2 oran, ince çerçeve
function flagSVG(iso,sz){const k=flagSym(iso);const h=Math.round((sz||18)*0.72),w=Math.round(h*1.5);
  if(!k)return `<span class="cflag" style="font-size:${Math.max(8,(sz||18)*0.42)}px">${iso}</span>`;
  return `<svg class="flg" width="${w}" height="${h}" viewBox="0 0 30 20" aria-label="${iso}"><use href="#flu-${k}"/></svg>`;}


// Bölgenin en büyük kara parçasının sınırları (haritada oyuncu bayrağı bu kutuya oturtulur)
const TBOX=[];
function terrBox(t){if(TBOX[t.id])return TBOX[t.id];let best=null,ba=-1;
  if(t.a<1.2||!t.d){const r=t.a<0.2?2.6:3.6;return TBOX[t.id]={x:t.c[0]-r,y:t.c[1]-r,w:2*r,h:2*r};}
  for(const sp of t.d.split('M')){if(!sp)continue;const nums=sp.replace(/[LZz]/g,' ').trim().split(/[\s,]+/).map(Number);if(nums.length<6)continue;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,ar=0;for(let i=0;i+1<nums.length;i+=2){const x=nums[i],y=nums[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      const j=(i+2)%nums.length;ar+=x*nums[j+1]-nums[j]*y;}
    ar=Math.abs(ar);if(ar>ba){ba=ar;best={x:x0,y:y0,w:x1-x0,h:y1-y0};}}
  if(!best)best={x:t.c[0]-2,y:t.c[1]-2,w:4,h:4};
  // bayrağın 3:2 oranını koruyarak kutuyu kaplayacak şekilde büyüt
  let {x,y,w,h}=best;w=Math.max(w,1.5);h=Math.max(h,1);const r=w/h;
  if(r>3.4){w=h*1.5;}            // çok geniş ülke (Rusya, Şili gibi): bayrak yan yana tekrarlanır
  else if(r<0.6){h=w/1.5;}       // çok uzun ülke: alt alta tekrarlanır
  else if(r>1.5){const nh=w/1.5;y-=(nh-h)/2;h=nh;}else{const nw=h*1.5;x-=(nw-w)/2;w=nw;}
  return TBOX[t.id]={x,y,w,h};}
