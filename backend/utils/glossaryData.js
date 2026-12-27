const GLOSSARY_TERMS = [
  {
    id: 'indemnity',
    term: 'Indemnity',
    category: 'Risk & Liability',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Section 124',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'A contract by which one party promises to save the other from loss caused by the promisor or any third person.'
    },
    translations: {
      English: {
        simpleDefinition: 'A promise by one party to compensate the other for specific losses, damages, or legal claims.',
        detailedExplanation:
          'Indemnity clauses shift financial responsibility for certain risks (such as third-party lawsuits, IP infringement, or property damage) from one party to the other. Broad indemnities without a monetary cap can expose an individual or small business to substantial liability.',
        example:
          'A software freelancer agrees to indemnify a client if the code delivered infringes a third party’s copyright.'
      },
      Hindi: {
        simpleDefinition: 'एक पक्ष का दूसरे पक्ष को किसी विशेष नुकसान, हर्जाने या कानूनी दावे की भरपाई करने का वादा।',
        detailedExplanation:
          'क्षतिपूर्ति (Indemnity) खंड कुछ जोखिमों की वित्तीय जिम्मेदारी एक पक्ष से दूसरे पक्ष पर डालते हैं। बिना सीमा वाली क्षतिपूर्ति से व्यक्ति या छोटे व्यवसाय पर बड़ा वित्तीय भार आ सकता है।',
        example:
          'एक फ्रीलांसर इस बात की क्षतिपूर्ति करने के लिए सहमत होता है कि यदि उसके द्वारा दिए गए कोड से किसी तीसरे पक्ष के कॉपीराइट का उल्लंघन होता है तो वह नुकसान की भरपाई करेगा।'
      },
      Marathi: {
        simpleDefinition: 'एका पक्षाने दुसऱ्या पक्षाचे विशिष्ट नुकसान, हानी किंवा कायदेशीर दाव्याची भरपाई करण्याचे दिलेले वचन.',
        detailedExplanation:
          'नुकसानभरपाई (Indemnity) कलम काही जोखमींची आर्थिक जबाबदारी एका पक्षाकडून दुसऱ्या पक्षाकडे हस्तांतरित करते. कमाल मर्यादा नसलेली नुकसानभरपाई मोठ्या आर्थिक दायित्वाला कारणीभूत ठरू शकते.',
        example:
          'जर दिलेल्या सॉफ्टवेअर कोडमुळे त्रयस्थ पक्षाच्या कॉपीराइटचे उल्लंघन झाले, तर होणाऱ्या नुकसानीची भरपाई करण्याची जबाबदारी फ्रीलांसर स्वीकारतो.'
      }
    },
    relatedTerms: ['Liability', 'Limitation of Liability', 'Breach of Contract']
  },
  {
    id: 'liability',
    term: 'Liability',
    category: 'Risk & Liability',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Section 73',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Compensation for loss or damage caused by breach of contract.'
    },
    translations: {
      English: {
        simpleDefinition: 'Legal and financial responsibility for failing to meet an obligation or causing harm.',
        detailedExplanation:
          'In contracts, liability determines who pays when something goes wrong, such as delayed delivery, data breach, or property damage. Always check whether liability is limited to fees paid or unlimited.',
        example:
          'A tenant is liable to pay for structural repairs if damage was caused intentionally or through gross negligence.'
      },
      Hindi: {
        simpleDefinition: 'किसी दायित्व को पूरा न करने या नुकसान पहुँचाने की कानूनी और वित्तीय जिम्मेदारी।',
        detailedExplanation:
          'अनुबंधों में दायित्व (Liability) यह तय करता है कि देरी, डेटा उल्लंघन या संपत्ति नुकसान जैसी स्थिति में भुगतान कौन करेगा। हमेशा देखें कि दायित्व सीमित है या असीमित।',
        example:
          'यदि किरायेदार की लापरवाही से संपत्ति को नुकसान होता है, तो उसकी मरम्मत का खर्च चुकाना किरायेदार का दायित्व होगा।'
      },
      Marathi: {
        simpleDefinition: 'करारातील जबाबदारी पूर्ण न केल्यास किंवा नुकसान झाल्यास येणारे कायदेशीर व आर्थिक दायित्व.',
        detailedExplanation:
          'करारामध्ये दायित्व (Liability) हे ठरवते की काही चूक किंवा नुकसान झाल्यास त्याची भरपाई कोणी करायची. दायित्व मर्यादित आहे की अमर्यादित हे तपासणे महत्त्वाचे असते.',
        example:
          'भाडेकरूच्या निष्काळजीपणामुळे घराचे नुकसान झाल्यास त्याची भरपाई करण्याची जबाबदारी भाडेकरूवर राहील.'
      }
    },
    relatedTerms: ['Limitation of Liability', 'Indemnity', 'Breach of Contract']
  },
  {
    id: 'jurisdiction',
    term: 'Jurisdiction',
    category: 'Dispute Resolution',
    indianReference: {
      sourceName: 'Code of Civil Procedure, 1908 — Section 20',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Defines territorial courts where civil suits may be instituted.'
    },
    translations: {
      English: {
        simpleDefinition: 'The geographic city or court that has the authority to hear legal disputes under the contract.',
        detailedExplanation:
          'An exclusive jurisdiction clause specifies which city’s courts will decide any lawsuit. For example, if a contract says "exclusive jurisdiction of courts in Mumbai", you may have to litigate in Mumbai even if you live in Pune or Delhi.',
        example:
          'All disputes arising under this employment agreement shall be subject to the exclusive jurisdiction of courts in Bengaluru.'
      },
      Hindi: {
        simpleDefinition: 'वह शहर या न्यायालय जिसे अनुबंध से जुड़े कानूनी विवादों की सुनवाई का अधिकार होता है।',
        detailedExplanation:
          'विशेष क्षेत्राधिकार (Exclusive Jurisdiction) खंड यह तय करता है कि विवाद होने पर किस शहर की अदालत में मामला चलेगा। दूसरे शहर में मुकदमा लड़ना समय और खर्च बढ़ा सकता है।',
        example:
          'इस अनुबंध से उत्पन्न सभी विवाद केवल मुंबई की अदालतों के क्षेत्राधिकार के अधीन होंगे।'
      },
      Marathi: {
        simpleDefinition: 'कराराशी संबंधित कायदेशीर वादांवर सुनावणी करण्याचा अधिकार असलेले शहर किंवा न्यायालय.',
        detailedExplanation:
          'अधिकारक्षेत्र (Jurisdiction) कलम हे निश्चित करते की विवाद उद्भवल्यास कोणत्या शहरातील न्यायालयात खटला चालवला जाईल.',
        example:
          'या करारातून उद्भवणारे सर्व वाद केवळ पुणे येथील न्यायालयांच्या अधिकारक्षेत्राखाली येतील.'
      }
    },
    relatedTerms: ['Governing Law', 'Arbitration']
  },
  {
    id: 'arbitration',
    term: 'Arbitration',
    category: 'Dispute Resolution',
    indianReference: {
      sourceName: 'Arbitration and Conciliation Act, 1996 — Section 7',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Governs arbitration agreements and private dispute resolution in India.'
    },
    translations: {
      English: {
        simpleDefinition: 'A private method of resolving disputes outside regular courts using a neutral arbitrator.',
        detailedExplanation:
          'Instead of filing a civil suit, parties present arguments to one or three arbitrators whose decision (award) is usually legally binding. Check who chooses the arbitrator, the seat (city) of arbitration, and who bears the arbitration fees.',
        example:
          'Any dispute not settled amicably within 30 days shall be referred to a sole arbitrator in New Delhi under the Arbitration and Conciliation Act, 1996.'
      },
      Hindi: {
        simpleDefinition: 'नियमित अदालत के बाहर एक तटस्थ मध्यस्थ के माध्यम से विवाद सुलझाने की निजी प्रक्रिया।',
        detailedExplanation:
          'मध्यस्थता (Arbitration) में विवाद अदालत के बजाय एक या तीन मध्यस्थों के सामने रखा जाता है और उनका निर्णय आमतौर पर बाध्यकारी होता है। मध्यस्थ का चयन और शुल्क कौन देगा, यह जांचना जरूरी है।',
        example:
          'यदि 30 दिनों में आपसी सहमति नहीं बनती, तो विवाद मध्यस्थता और सुलह अधिनियम, 1996 के तहत नई दिल्ली में मध्यस्थ को भेजा जाएगा।'
      },
      Marathi: {
        simpleDefinition: 'नियमित न्यायालयाबाहेर तटस्थ लवादाद्वारे वाद सोडवण्याची खासगी प्रक्रिया.',
        detailedExplanation:
          'लवाद (Arbitration) प्रक्रियेत न्यायालयाऐवजी एका किंवा तीन लवादांसमोर प्रकरण मांडले जाते आणि त्यांचा निर्णय सामान्यतः बंधनकारक असतो. लवादाची निवड व खर्च कोणाकडे राहील हे पाहणे आवश्यक आहे.',
        example:
          '३० दिवसांत वाद न सुटल्यास तो लवाद आणि समेट कायदा, १९९६ अंतर्गत मुंबई येथे एका लवादाकडे पाठवला जाईल.'
      }
    },
    relatedTerms: ['Jurisdiction', 'Governing Law']
  },
  {
    id: 'breach-of-contract',
    term: 'Breach of Contract',
    category: 'Core Contract Concepts',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Sections 39, 73 & 74',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Addresses refusal to perform and consequences/compensation for breach.'
    },
    translations: {
      English: {
        simpleDefinition: 'Breaking or failing to fulfill a promise or condition stated in a valid agreement.',
        detailedExplanation:
          'A breach happens when one party misses a payment, fails to deliver services, breaks confidentiality, or violates another contractual duty. Contracts often specify a "cure period" (e.g., 15 days to fix the issue) before termination or penalties apply.',
        example:
          'Failure to pay monthly rent for two consecutive months constitutes a material breach of the lease agreement.'
      },
      Hindi: {
        simpleDefinition: 'वैध समझौते में लिखी किसी शर्त या वादे को तोड़ना या पूरा न करना।',
        detailedExplanation:
          'अनुबंध उल्लंघन तब होता है जब कोई पक्ष भुगतान न करे, सेवा न दे या गोपनीयता भंग करे। कई अनुबंधों में सुधार के लिए "क्योर पीरियड" (जैसे 15 दिन) दिया जाता है।',
        example:
          'लगातार दो महीने किराया न देना किराया समझौते का गंभीर उल्लंघन माना जाएगा।'
      },
      Marathi: {
        simpleDefinition: 'कायदेशीर करारातील दिलेले वचन किंवा अट मोडणे किंवा पूर्ण न करणे.',
        detailedExplanation:
          'एखाद्या पक्षाने देयक न दिल्यास, सेवा न पुरवल्यास किंवा गोपनीयतेचा भंग केल्यास करारभंग होतो. अनेक करारांमध्ये चूक सुधारण्यासाठी ठराविक कालावधी (cure period) दिला जातो.',
        example:
          'सलग दोन महिने भाडे न भरणे हा भाडे कराराचा गंभीर भंग मानला जाईल.'
      }
    },
    relatedTerms: ['Termination', 'Liability', 'Indemnity']
  },
  {
    id: 'force-majeure',
    term: 'Force Majeure',
    category: 'Risk & Liability',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Sections 32 & 56',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Contingent contracts and Doctrine of Frustration when performance becomes impossible.'
    },
    translations: {
      English: {
        simpleDefinition: 'Extraordinary, uncontrollable events (like floods, war, or government lockdowns) that excuse delayed or impossible performance.',
        detailedExplanation:
          'A Force Majeure clause pauses or ends obligations when unforeseen disasters prevent either party from performing. Notice requirements are critical—you usually must notify the other side promptly in writing.',
        example:
          'Neither party shall be liable for delays caused by natural disasters, strikes, or statutory government orders.'
      },
      Hindi: {
        simpleDefinition: 'बाढ़, युद्ध या सरकारी प्रतिबंध जैसी असाधारण घटनाएँ जो अनुबंध पूरा न कर पाने पर छूट देती हैं।',
        detailedExplanation:
          'फोर्स मेज्योर खंड अप्रत्याशित आपदाओं के समय दायित्वों को अस्थायी रूप से रोक देता है। प्रभावित पक्ष को अक्सर लिखित सूचना समय पर देनी होती है।',
        example:
          'प्राकृतिक आपदा या सरकारी आदेश के कारण हुई देरी के लिए कोई भी पक्ष जिम्मेदार नहीं होगा।'
      },
      Marathi: {
        simpleDefinition: 'पूर, युद्ध किंवा सरकारी बंदी यांसारख्या अनपेक्षित घटनांमुळे करार पूर्ण न करण्यास मिळणारी सूट.',
        detailedExplanation:
          'फोर्स मॅज्योर कलम नैसर्गिक आपत्ती किंवा असामान्य परिस्थितीत करारातील जबाबदाऱ्या तात्पुरत्या स्थगित करते. याबाबत वेळेत लेखी कळवणे आवश्यक असते.',
        example:
          'नैसर्गिक आपत्ती किंवा सरकारी आदेशामुळे झालेल्या विलंबासाठी कोणताही पक्ष जबाबदार राहणार नाही.'
      }
    },
    relatedTerms: ['Termination', 'Breach of Contract']
  },
  {
    id: 'confidentiality',
    term: 'Confidentiality',
    category: 'Information & IP',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Section 27 Context & Equitable Duty',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Contractual confidentiality obligations are enforceable when clearly defined.'
    },
    translations: {
      English: {
        simpleDefinition: 'A legal duty to keep private business, technical, or personal information secret and not share it with outsiders.',
        detailedExplanation:
          'Confidentiality clauses protect trade secrets, customer lists, pricing, and salary details. Check how long the obligation lasts after the contract ends (survival period) and what exceptions exist (such as publicly known facts or legal compulsion).',
        example:
          'The employee shall not disclose proprietary client data during employment or for 2 years after termination.'
      },
      Hindi: {
        simpleDefinition: 'निजी व्यावसायिक, तकनीकी या व्यक्तिगत जानकारी को गुप्त रखने और बाहरी लोगों से साझा न करने का कानूनी दायित्व।',
        detailedExplanation:
          'गोपनीयता खंड व्यापारिक रहस्य, ग्राहक सूची और मूल्य निर्धारण की रक्षा करते हैं। देखें कि अनुबंध समाप्त होने के बाद यह नियम कितने समय तक लागू रहता है।',
        example:
          'कर्मचारी नौकरी के दौरान और समाप्त होने के 2 वर्ष बाद तक कंपनी का गोपनीय डेटा साझा नहीं करेगा।'
      },
      Marathi: {
        simpleDefinition: 'खासगी व्यावसायिक, तांत्रिक किंवा वैयक्तिक माहिती गुप्त ठेवण्याचे कायदेशीर बंधन.',
        detailedExplanation:
          'गोपनीयता कलमे व्यवसायिक गुपिते व ग्राहकांची माहिती सुरक्षित ठेवतात. करार संपल्यानंतरही हे बंधन किती काळ लागू राहते हे तपासणे गरजेचे असते.',
        example:
          'कर्मचाऱ्याने नोकरीदरम्यान तसेच नोकरी सोडल्यानंतर २ वर्षांपर्यंत कंपनीची गोपनीय माहिती उघड करू नये.'
      }
    },
    relatedTerms: ['Non-disclosure Agreement', 'Termination']
  },
  {
    id: 'termination',
    term: 'Termination',
    category: 'Duration & Exit',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Sections 39 & 62',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Covers termination for breach, mutual rescission, and notice-based exit.'
    },
    translations: {
      English: {
        simpleDefinition: 'How and when either party can legally end the agreement before its natural end date.',
        detailedExplanation:
          'Termination clauses typically cover termination for convenience (with a notice period like 30 or 60 days) and termination for cause (immediate exit due to serious misconduct or breach). Watch out for asymmetric termination rights where only one party can exit easily.',
        example:
          'Either party may terminate this agreement without cause by giving 30 days prior written notice.'
      },
      Hindi: {
        simpleDefinition: 'यह तय करने वाला नियम कि कोई भी पक्ष अनुबंध को समय से पहले कैसे और कब समाप्त कर सकता है।',
        detailedExplanation:
          'समाप्ति खंड में नोटिस अवधि (जैसे 30 या 60 दिन) और गंभीर उल्लंघन पर तत्काल समाप्ति की शर्तें होती हैं। ध्यान दें कि क्या दोनों पक्षों को समान अधिकार मिले हैं।',
        example:
          'कोई भी पक्ष 30 दिन का पूर्व लिखित नोटिस देकर इस समझौते को समाप्त कर सकता है।'
      },
      Marathi: {
        simpleDefinition: 'कोणताही पक्ष करार मुदतीपूर्वी केव्हा व कशा प्रकारे समाप्त करू शकतो याचे नियम.',
        detailedExplanation:
          'करार समाप्तीच्या कलमात नोटीस कालावधी (उदा. ३० किंवा ६० दिवस) आणि गंभीर भंगाबद्दल तात्काळ समाप्तीच्या अटी असतात. दोन्ही बाजूंना समान हक्क आहेत का हे पहावे.',
        example:
          'कोणताही पक्ष ३० दिवसांची लेखी पूर्वसूचना देऊन हा करार संपुष्टात आणू शकतो.'
      }
    },
    relatedTerms: ['Notice Period', 'Lock-in Period', 'Breach of Contract']
  },
  {
    id: 'consideration',
    term: 'Consideration',
    category: 'Core Contract Concepts',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Sections 2(d) & 25',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'An agreement without consideration is generally void under Section 25, subject to statutory exceptions.'
    },
    translations: {
      English: {
        simpleDefinition: 'The value (money, services, goods, or a promise) exchanged between parties to make a contract legally binding.',
        detailedExplanation:
          'Under Indian contract law, a valid contract generally requires something of value given in return for a promise—such as salary for work, rent for housing, or fees for consulting.',
        example:
          'In consideration of the services rendered, the company shall pay the consultant ₹50,000 per month.'
      },
      Hindi: {
        simpleDefinition: 'अनुबंध को कानूनी रूप से वैध बनाने के लिए दोनों पक्षों के बीच दिया जाने वाला मूल्य (पैसा, सेवा या वस्तु)।',
        detailedExplanation:
          'भारतीय संविदा अधिनियम के अनुसार, वैध अनुबंध के लिए प्रतिफल (Consideration) आवश्यक होता है—जैसे काम के बदले वेतन या मकान के बदले किराया।',
        example:
          'दी गई सेवाओं के प्रतिफल में कंपनी सलाहकार को ₹50,000 प्रति माह का भुगतान करेगी।'
      },
      Marathi: {
        simpleDefinition: 'करार कायदेशीरदृष्ट्या वैध ठरण्यासाठी दोन्ही पक्षांमध्ये दिली जाणारी किंमत (पैसे, सेवा किंवा वस्तू).',
        detailedExplanation:
          'भारतीय करार कायद्यानुसार वैध करारासाठी मोबदला (Consideration) आवश्यक असतो—जसे कामाच्या बदल्यात पगार किंवा घराच्या बदल्यात भाडे.',
        example:
          'दिलेल्या सेवांच्या मोबदल्यात कंपनी सल्लागाराला दरमहा ₹५०,००० देईल.'
      }
    },
    relatedTerms: ['Breach of Contract']
  },
  {
    id: 'non-disclosure-agreement',
    term: 'Non-disclosure Agreement',
    category: 'Information & IP',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 & Information Technology Act, 2000 (Sec 72A)',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Protects confidential disclosures in commercial and employment relationships.'
    },
    translations: {
      English: {
        simpleDefinition: 'A legal contract (NDA) creating a confidential relationship where recipients must not share sensitive information.',
        detailedExplanation:
          'NDAs can be mutual (both sides share secrets) or one-way (only one side discloses). Verify what counts as confidential, whether non-compete language is hidden inside, and how long secrecy lasts.',
        example:
          'Before reviewing the startup’s financial model, the investor signed a mutual Non-disclosure Agreement.'
      },
      Hindi: {
        simpleDefinition: 'एक कानूनी समझौता (NDA) जो संवेदनशील जानकारी को गोपनीय रखने के लिए बाध्य करता है।',
        detailedExplanation:
          'NDA एकतरफा या पारस्परिक हो सकता है। यह जांचना चाहिए कि क्या जानकारी गोपनीय मानी जाएगी और गोपनीयता की अवधि कितनी है।',
        example:
          'निवेशक ने कंपनी की व्यावसायिक योजना देखने से पहले एक गोपनीयता समझौते (NDA) पर हस्ताक्षर किए।'
      },
      Marathi: {
        simpleDefinition: 'संवेदनशील माहिती इतरांना न सांगण्याचे बंधन घालणारा कायदेशीर करार (NDA).',
        detailedExplanation:
          'NDA एकतर्फी किंवा परस्पर असू शकतो. कोणती माहिती गोपनीय आहे आणि ती किती काळ गुप्त ठेवायची आहे हे तपासणे महत्त्वाचे असते.',
        example:
          'कंपनीची व्यावसायिक माहिती तपासण्यापूर्वी गुंतवणूकदाराने गोपनीयता करारावर (NDA) स्वाक्षरी केली.'
      }
    },
    relatedTerms: ['Confidentiality', 'Termination']
  },
  {
    id: 'limitation-of-liability',
    term: 'Limitation of Liability',
    category: 'Risk & Liability',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872 — Sections 73 & 74',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Parties frequently cap contractual damages, though statutory exceptions may apply.'
    },
    translations: {
      English: {
        simpleDefinition: 'A clause that caps the maximum amount of money one party has to pay the other if something goes wrong.',
        detailedExplanation:
          'Service providers and vendors use liability caps (e.g., total fees paid in the last 12 months) and exclude indirect/consequential losses. Always check if the cap applies equally to both sides or only protects one party.',
        example:
          'The vendor’s total aggregate liability under this agreement shall not exceed the fees paid in the preceding 6 months.'
      },
      Hindi: {
        simpleDefinition: 'एक खंड जो किसी गलती या नुकसान की स्थिति में चुकाए जाने वाले अधिकतम मुआवजे की सीमा तय करता है।',
        detailedExplanation:
          'कंपनियाँ अक्सर अपनी देनदारी को पिछले कुछ महीनों की फीस तक सीमित करती हैं। जांचें कि यह सीमा दोनों पक्षों पर लागू है या केवल एक पक्ष को बचाती है।',
        example:
          'इस समझौते के तहत विक्रेता का कुल दायित्व पिछले 6 महीनों में प्राप्त शुल्क से अधिक नहीं होगा।'
      },
      Marathi: {
        simpleDefinition: 'नुकसान झाल्यास एका पक्षाने दुसऱ्या पक्षाला द्यायच्या कमाल भरपाईची मर्यादा ठरवणारे कलम.',
        detailedExplanation:
          'सेवा पुरवठादार अनेकदा आपले आर्थिक दायित्व ठराविक महिन्यांच्या शुल्कापुरते मर्यादित ठेवतात. ही मर्यादा दोन्ही बाजूंना समान आहे का ते तपासा.',
        example:
          'या कराराखालील पुरवठादाराचे एकूण दायित्व मागील ६ महिन्यांत दिलेल्या शुल्कापेक्षा जास्त नसेल.'
      }
    },
    relatedTerms: ['Liability', 'Indemnity']
  },
  {
    id: 'governing-law',
    term: 'Governing Law',
    category: 'Dispute Resolution',
    indianReference: {
      sourceName: 'Indian Contract Act, 1872',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Determines which country’s or state’s substantive laws interpret the contract.'
    },
    translations: {
      English: {
        simpleDefinition: 'Specifies which country’s laws will be used to interpret and enforce the contract.',
        detailedExplanation:
          'Even if two parties are in different countries or states, the Governing Law clause chooses one legal system (such as the laws of India). Foreign governing law can create unexpected compliance costs for Indian users.',
        example:
          'This agreement shall be governed by and construed in accordance with the laws of India.'
      },
      Hindi: {
        simpleDefinition: 'यह बताता है कि अनुबंध की व्याख्या और पालन किस देश के कानूनों के अनुसार होगा।',
        detailedExplanation:
          'शासी कानून (Governing Law) खंड तय करता है कि विवाद की स्थिति में भारत के कानून लागू होंगे या किसी अन्य देश के।',
        example:
          'यह समझौता भारत के कानूनों द्वारा शासित और व्याख्यायित होगा।'
      },
      Marathi: {
        simpleDefinition: 'कराराचा अर्थ लावण्यासाठी आणि अंमलबजावणीसाठी कोणत्या देशाचा कायदा लागू होईल हे ठरवणारे कलम.',
        detailedExplanation:
          'शासकीय कायदा (Governing Law) कलम हे स्पष्ट करते की कराराला भारताचे कायदे लागू राहतील की इतर देशाचे.',
        example:
          'हा करार भारताच्या कायद्यांनुसार नियंत्रित केला जाईल आणि त्याचा अर्थ लावला जाईल.'
      }
    },
    relatedTerms: ['Jurisdiction', 'Arbitration']
  },
  {
    id: 'lock-in-period',
    term: 'Lock-in Period',
    category: 'Duration & Exit',
    indianReference: {
      sourceName: 'Transfer of Property Act, 1882 & Model Tenancy Context',
      sourceUrl: 'https://www.indiacode.nic.in/',
      note: 'Commonly used in Indian Leave & License / rental and employment training bonds.'
    },
    translations: {
      English: {
        simpleDefinition: 'A fixed minimum duration during which a party cannot leave the agreement without paying a penalty or remaining rent.',
        detailedExplanation:
          'Common in Indian rental agreements (e.g., 6-month lock-in) and some employment agreements. Exiting during a lock-in period often requires forfeiting the security deposit or paying for the remaining lock-in months.',
        example:
          'The first 6 months of the 11-month Leave and License agreement shall be a lock-in period for the Licensee.'
      },
      Hindi: {
        simpleDefinition: 'एक निश्चित न्यूनतम अवधि जिसके दौरान कोई पक्ष जुर्माना दिए बिना समझौता नहीं छोड़ सकता।',
        detailedExplanation:
          'भारतीय किराया समझौतों में लॉक-इन अवधि आम है। इस अवधि के दौरान घर खाली करने पर सुरक्षा जमा राशि जब्त हो सकती है।',
        example:
          '11 महीने के किराया समझौते के पहले 6 महीने लॉक-इन अवधि होंगे।'
      },
      Marathi: {
        simpleDefinition: 'ठराविक किमान कालावधी ज्यामध्ये दंड न भरता करार मोडता येत नाही.',
        detailedExplanation:
          'भारतातील भाडे करारांमध्ये लॉक-इन कालावधी सामान्य असतो. या काळात करार सोडल्यास अनामत रक्कम (Security Deposit) जप्त होऊ शकते.',
        example:
          '११ महिन्यांच्या भाडे कराराचे पहिले ६ महिने लॉक-इन कालावधी असतील.'
      }
    },
    relatedTerms: ['Termination', 'Notice Period']
  },
  {
    id: 'notice-period',
    term: 'Notice Period',
    category: 'Duration & Exit',
    indianReference: {
      sourceName: 'Ministry of Labour and Employment / Industrial & Employment Terms',
      sourceUrl: 'https://labour.gov.in/',
      note: 'Governs advance written intimation prior to resignation, termination, or lease exit.'
    },
    translations: {
      English: {
        simpleDefinition: 'The advance waiting time (e.g., 30, 60, or 90 days) required before ending an employment or rental contract.',
        detailedExplanation:
          'Always check whether the notice period is equal for both employer and employee (or landlord and tenant), and whether notice buyout (salary in lieu of notice) is allowed.',
        example:
          'Post confirmation, either the employer or employee may terminate employment by serving 60 days written notice.'
      },
      Hindi: {
        simpleDefinition: 'नौकरी या किराया समझौता समाप्त करने से पहले दी जाने वाली अनिवार्य अग्रिम सूचना अवधि।',
        detailedExplanation:
          'जांचें कि नोटिस अवधि दोनों पक्षों के लिए समान है या नहीं, और क्या नोटिस के बदले वेतन भुगतान (Buyout) का विकल्प उपलब्ध है।',
        example:
          'स्थायी होने के बाद, कर्मचारी या नियोक्ता 60 दिनों का लिखित नोटिस देकर सेवा समाप्त कर सकते हैं।'
      },
      Marathi: {
        simpleDefinition: 'नोकरी किंवा भाडे करार संपवण्यापूर्वी द्यावी लागणारी आगाऊ लेखी सूचना मुदत.',
        detailedExplanation:
          'नोटीस कालावधी दोन्ही बाजूंसाठी समान आहे का आणि नोटीसऐवजी पगार भरण्याचा (Buyout) पर्याय आहे का हे पहावे.',
        example:
          'कायम झाल्यानंतर कर्मचारी किंवा कंपनी ६० दिवसांची लेखी नोटीस देऊन करार संपवू शकतात.'
      }
    },
    relatedTerms: ['Termination', 'Lock-in Period']
  }
];

module.exports = { GLOSSARY_TERMS };
