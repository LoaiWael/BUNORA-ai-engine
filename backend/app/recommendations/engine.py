def generate_recommendations(coffee_info):
    # Default parameters
    method = "V60 / Pour Over"
    grind_size = "متوسط النعومة (Medium-Fine)"
    water_temp = "90 - 93 درجة مئوية"
    ratio = "1:15"
    steps = [
        "اغسل الفلتر الورقي بالماء الساخن وتخلص من الماء.",
        "أضف القهوة المطحونة.",
        "قم بالترطيب المسبق (Bloom) بصب كمية قليلة من الماء وانتظر 30 ثانية.",
        "صب باقي الماء بحركات دائرية بطيئة ومستمرة."
    ]
    
    # Adjust based on Roast Level
    if coffee_info.roast_level == "Dark":
        water_temp = "85 - 88 درجة مئوية (لتجنب المرارة)"
        method = "French Press أو Espresso"
        grind_size = "خشن (للفرينش بريس) أو ناعم جداً (للإسبريسو)"
    elif coffee_info.roast_level == "Light":
        water_temp = "93 - 96 درجة مئوية (لاستخلاص أفضل للحمضية)"
        
    # Storage Advice
    storage = {
        "container": "وعاء محكم الإغلاق (Airtight) غير شفاف.",
        "environment": "احفظها في مكان بارد وجاف بعيداً عن أشعة الشمس المباشرة والحرارة والرطوبة.",
        "practical_tip": "لا تضع القهوة في الثلاجة لتجنب تكثف الرطوبة وتغير الروائح."
    }
    
    # Education
    education = "مصطلح 'المعالجة المغسولة (Washed)' يعني أن قشرة ولب كرزة القهوة تم إزالتها بالماء قبل التجفيف، مما يعطي كوباً نظيفاً وحمضية واضحة."
    if coffee_info.processing_method == "Natural":
         education = "المعالجة المجففة (Natural) تعني تجفيف القهوة بقشرتها، مما يعزز الحلاوة والإيحاءات الفاكهية."

    return {
        "brewing": {
            "method": method,
            "grind_size": grind_size,
            "water_temp": water_temp,
            "ratio": ratio,
            "instructions": steps
        },
        "storage": storage,
        "education": education
    }


def generate_prediction_guidance(
    species: str,
    processing_method: str,
    tier: str,
    moisture: float | None = None,
) -> dict[str, str]:
    """Return practical Arabic brewing and storage recommendations for a prediction."""
    proc_lower = (processing_method or "").lower()

    brewing_method = "الترشيح اليدوي (V60 أو Chemex) لإبراز الوضوح والنكهات العطرية"
    water_temp = "91° – 94° مئوية"
    grind_note = "طحن متوسط إلى متوسط ناعم"

    if species.lower() == "robusta" or tier == "Commercial Grade":
        brewing_method = "الإسبريسو أو الموكا بوت أو القهوة بالحليب لقوام غني ومرارة متوازنة"
        water_temp = "88° – 91° مئوية"
        grind_note = "طحن ناعم يناسب الضغط والاستخلاص السريع"
    elif "natural" in proc_lower and "pulped" not in proc_lower:
        brewing_method = "التقطير اليدوي أو الكيميكس أو الأيروبرس لإبراز الحلاوة الفاكهية"
        water_temp = "90° – 92° مئوية"
        grind_note = "طحن متوسط يوازن بين القوام والحلاوة"
    elif "semi-washed" in proc_lower or "semi-pulped" in proc_lower:
        brewing_method = "الفرينش برس أو الإسبريسو لإبراز القوام الكثيف والنكهة الترابية الدافئة"
        water_temp = "89° – 92° مئوية"
        grind_note = "طحن متوسط خشن للفرينش برس أو ناعم للإسبريسو"

    if moisture is not None and moisture > 12.0:
        storage_tip = (
            "بسبب ارتفاع الرطوبة النسبية، يُنصح بحفظ الحبوب في وعاء محكم الإغلاق مزود "
            "بصمام تفريغ في مكان جاف ومظلم واستهلاكها خلال 3 أسابيع بعد التحميص."
        )
    else:
        storage_tip = (
            "احفظ الحبوب كاملة في عبوة معتمة محكمة الإغلاق بعيداً عن الحرارة والضوء "
            "والرطوبة، واطحن الكمية المطلوبة مباشرة قبل التحضير."
        )

    return {
        "brewing_method": brewing_method,
        "water_temp": water_temp,
        "grind_note": grind_note,
        "storage_tip": storage_tip,
    }