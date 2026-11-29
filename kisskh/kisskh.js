// KissKH 影视TV(FongMi 5.9.0) 爬虫
// 接口: https://github.com/sicenl67-create/kisskh-tvbox
// 用法: tv.json 中 type=3, api 指向本文件, ext 可填镜像站(默认 https://kisskh.do)

import {Spider, page} from "catvod";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
const SIGN = "https://enc-dec.app/api/enc-kisskh";
const PAGE_SIZE = 24;

const TYPE_NAME = {
    TVSeries: "剧集",
    Movie: "电影",
    Anime: "动漫",
    Hollywood: "欧美",
    Documentary: "纪录片"
};

const CATS = [
    {id: "update", name: "最新更新", q: {order: 1}},
    {id: "show", name: "最新上架", q: {order: 2}},
    {id: "top", name: "高分榜", api: "/api/DramaList/TopRating?ispc=false"},
    {id: "view", name: "最多观看", api: "/api/DramaList/MostView?ispc=false&c=0"},
    {id: "coming", name: "即将上线", api: "/api/DramaList/Upcoming?ispc=false"},
    {id: "kr", name: "韩剧", q: {country: 2}},
    {id: "cn", name: "国产剧", q: {country: 1}},
    {id: "th", name: "泰剧", q: {country: 5}},
    {id: "jp", name: "日剧", q: {country: 3}},
    {id: "tw", name: "台剧", q: {country: 7}},
    {id: "hk", name: "港剧", q: {country: 4}},
    {id: "ph", name: "菲剧", q: {country: 8}},
    {id: "movie", name: "电影", q: {type: 2}},
    {id: "series", name: "剧集", q: {type: 1}}
];

function findCat(id) {
    for (let i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return null;
}

function pic(url) {
    let s = url || "";
    if (s.indexOf("serveproxy.com/?url=") > -1) {
        s = s.split("serveproxy.com/?url=")[1];
    } else if (s.indexOf("wsrv.nl/?url=") > -1) {
        s = s.split("wsrv.nl/?url=")[1];
    }
    if (s.indexOf("http") !== 0 && s.indexOf("//") === 0) s = "https:" + s;
    return s;
}

function epName(n) {
    let num = Number(n);
    if (!isFinite(num)) return "第" + n + "集";
    return "第" + (num % 1 === 0 ? String(num) : String(num)) + "集";
}

function card(it) {
    return {
        vod_id: String(it.id),
        vod_name: it.title || "",
        vod_pic: pic(it.thumbnail),
        vod_remarks: String(it.label || "").trim()
    };
}

export default class KissKH extends Spider {

    constructor() {
        super();
        this.base = "https://kisskh.do";
    }

    init(extend) {
        let ext = (extend || "").trim();
        if (ext.indexOf("http") === 0) this.base = ext.replace(/\/+$/, "");
    }

    headers() {
        return {"User-Agent": UA, "Accept": "application/json, text/plain, */*"};
    }

    async getJSON(path) {
        return await this.net.json(this.base + path, {headers: this.headers(), timeout: 15000});
    }

    async key(text, type) {
        const r = await this.net.json(SIGN + "?text=" + encodeURIComponent(text) + "&type=" + type, {headers: {"User-Agent": UA}, timeout: 15000});
        return r && r.result ? r.result : "";
    }

    async homeContent(filter) {
        const list = [];
        for (let i = 0; i < CATS.length; i++) list.push({type_id: CATS[i].id, type_name: CATS[i].name});
        return {class: list};
    }

    async homeVideoContent() {
        try {
            const d = await this.getJSON("/api/DramaList/List?page=1&type=0&sub=0&country=0&status=0&order=1&pageSize=" + PAGE_SIZE);
            const items = (d && d.data) || [];
            const out = [];
            for (let i = 0; i < items.length; i++) out.push(card(items[i]));
            return {list: out};
        } catch (e) {
            this.log("homeVideoContent: " + e);
            return {list: [{vod_id: "err", vod_name: "ERR:" + String(e), vod_pic: "", vod_remarks: "debug"}]};
        }
    }

    async categoryContent(tid, pg, filter, extend) {
        const pageNum = Math.max(1, parseInt(pg, 10) || 1);
        const cat = findCat(String(tid)) || CATS[0];
        try {
            if (cat.api) {
                const arr = await this.getJSON(cat.api);
                const items = [];
                const src = arr || [];
                for (let i = 0; i < src.length; i++) items.push(card(src[i]));
                return page(items, pageNum, PAGE_SIZE);
            }
            const q = cat.q || {};
            const url = "/api/DramaList/List?page=" + pageNum
                + "&type=" + (q.type == null ? 0 : q.type)
                + "&sub=0&country=" + (q.country == null ? 0 : q.country)
                + "&status=" + (q.status == null ? 0 : q.status)
                + "&order=" + (q.order == null ? 1 : q.order)
                + "&pageSize=" + PAGE_SIZE;
            const d = await this.getJSON(url);
            const src = (d && d.data) || [];
            const items = [];
            for (let i = 0; i < src.length; i++) items.push(card(src[i]));
            const total = d && d.totalCount ? d.totalCount : items.length;
            return page(items, pageNum, PAGE_SIZE, total);
        } catch (e) {
            this.log("categoryContent " + tid + ": " + e);
            return page([{vod_id: "err", vod_name: "ERR:" + String(e), vod_pic: "", vod_remarks: tid}], pageNum, PAGE_SIZE);
        }
    }

    async searchContent(key, quick, pg) {
        const pageNum = Math.max(1, parseInt(pg, 10) || 1);
        try {
            const arr = await this.getJSON("/api/DramaList/Search?q=" + encodeURIComponent(key) + "&type=0");
            const src = arr || [];
            const items = [];
            for (let i = 0; i < src.length; i++) items.push(card(src[i]));
            return page(items, pageNum, PAGE_SIZE);
        } catch (e) {
            this.log("searchContent " + key + ": " + e);
            return page([], pageNum, PAGE_SIZE);
        }
    }

    async detailContent(ids) {
        const list = [];
        const arr = ids || [];
        for (let i = 0; i < arr.length; i++) {
            const id = String(arr[i]).replace(/[^0-9]/g, "");
            if (!id) continue;
            try {
                const d = await this.getJSON("/api/DramaList/Drama/" + id + "?isq=false");
                list.push(this.toVod(d, id));
            } catch (e) {
                this.log("detailContent " + id + ": " + e);
            }
        }
        return {list: list};
    }

    toVod(d, id) {
        const eps = (d && d.episodes) || [];
        const sorted = eps.slice(0).sort(function (a, b) { return Number(a.number) - Number(b.number); });
        const parts = [];
        for (let i = 0; i < sorted.length; i++) {
            const ep = sorted[i];
            parts.push(epName(ep.number) + "$" + String(ep.id));
        }
        const count = sorted.length;
        const status = String(d.status || "");
        const remarks = status === "Completed" ? ("全" + count + "集") : ("更新至" + count + "集");
        const year = String(d.releaseDate || "").slice(0, 4);
        const desc = String(d.description || "").replace(/\\r/g, "").trim();
        return {
            vod_id: String(d.id || id),
            vod_name: String(d.title || ""),
            vod_pic: pic(d.thumbnail),
            type_name: TYPE_NAME[d.type] || String(d.type || ""),
            vod_year: /^[0-9]{4}$/.test(year) ? year : "",
            vod_area: String(d.country || ""),
            vod_remarks: remarks,
            vod_content: desc,
            vod_play_from: "KissKH",
            vod_play_url: parts.join("#")
        };
    }

    async playerContent(flag, id, vipFlags) {
        const epId = String(id || "").replace(/[^0-9]/g, "");
        if (!epId) return {parse: 0, url: "", msg: "播放地址无效"};
        try {
            const kkey = await this.key(epId, "vid");
            if (!kkey) throw new Error("empty kkey");
            const info = await this.net.json(this.base + "/api/DramaList/Episode/" + epId + ".png?err=false&ts=&time=&kkey=" + kkey, {headers: this.headers(), timeout: 15000});
            const url = String((info && (info.Video || info.Video_tmp)) || "");
            if (url.indexOf("http") !== 0) throw new Error("no video url");
            const subs = await this.subtitles(epId);
            return {
                parse: 0,
                url: url,
                header: {"User-Agent": UA, "Referer": this.base + "/"},
                format: "application/x-mpegURL",
                subs: subs
            };
        } catch (e) {
            this.log("playerContent " + epId + ": " + e);
            return {parse: 0, url: "", msg: "取流失败，换个节点或稍后再试"};
        }
    }

    async subtitles(epId) {
        const out = [];
        try {
            const kkey = await this.key(epId, "sub");
            if (!kkey) return out;
            const list = await this.net.json(this.base + "/api/Sub/" + epId + "?kkey=" + kkey, {headers: this.headers(), timeout: 15000});
            const arr = list || [];
            for (let i = 0; i < arr.length; i++) {
                const s = arr[i];
                if (!s || !s.src) continue;
                out.push({
                    url: s.src,
                    name: String(s.label || "Sub"),
                    lang: String(s.land || ""),
                    format: "application/x-subrip",
                    flag: s.default ? 0 : 2
                });
            }
        } catch (e) {
            this.log("subtitles " + epId + ": " + e);
        }
        return out;
    }
}
