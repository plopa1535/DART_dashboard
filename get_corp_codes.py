import urllib.request
import zipfile
import io
import xml.etree.ElementTree as ET

API_KEY = "cab55bc55fe7483099eddb56af81d89360ba34f5"
url = f"https://opendart.fss.or.kr/api/corpCode.xml?crtfc_key={API_KEY}"

print("Downloading corp codes...")
try:
    response = urllib.request.urlopen(url)
    zip_file = zipfile.ZipFile(io.BytesIO(response.read()))
    xml_content = zip_file.read('CORPCODE.xml')

    root = ET.fromstring(xml_content)

    targets = ["삼성생명", "한화생명", "교보생명", "신한라이프", "신한생명"]

    print("Searching...")
    for company in root.findall('list'):
        corp_name = company.find('corp_name').text
        if corp_name and any(t in corp_name for t in targets):
            corp_code = company.find('corp_code').text
            stock_code = company.find('stock_code').text.strip() if company.find('stock_code') is not None and company.find('stock_code').text else ""
            print(f"Name: {corp_name}, Corp Code: {corp_code}, Stock Code: {stock_code}")
    print("Done")
except Exception as e:
    print(f"Error: {e}")
