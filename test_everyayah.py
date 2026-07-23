import urllib.request

folders = [
    "Abdullah_Matroud_128kbps",
    "Ali_Jaber_64kbps",
    "Hudhaify_128kbps",
    "Muhammad_Luhaidan_128kbps",
    "Luhaidan_128kbps",
    "Muhammad_Al_Luhaidan_128kbps",
    "Adel_Kalbani_128kbps",
    "Kalbani_128kbps",
    "Adel_Al_Kalbani_128kbps",
    "Badr_Al_Turki_128kbps",
    "Bader_Al_Turki_128kbps",
    "Badr_Turki_128kbps",
    "Hady_Toure_128kbps",
    "Muhammad_Hady_Toure_128kbps",
    "Al_Haffi_128kbps"
]

for folder in folders:
    url = f"https://everyayah.com/data/{folder}/001001.mp3"
    try:
        req = urllib.request.Request(url, method='HEAD')
        response = urllib.request.urlopen(req)
        if response.status == 200:
            print(f"FOUND: {folder}")
    except Exception as e:
        pass
        # print(f"NOT FOUND: {folder}")
